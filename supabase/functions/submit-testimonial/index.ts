import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import { z } from 'https://esm.sh/zod@3.24.2';

const submissionSchema = z.object({
  client_name: z
    .string()
    .trim()
    .min(1, 'Full name is required.')
    .max(100, 'Full name must be 100 characters or fewer.'),
  company_name: z
    .string()
    .trim()
    .max(100, 'Company name must be 100 characters or fewer.')
    .optional()
    .or(z.literal('')),
  project_name: z
    .string()
    .trim()
    .min(1, 'Project name is required.')
    .max(120, 'Project name must be 120 characters or fewer.'),
  rating: z
    .number()
    .int('Rating must be a whole number.')
    .min(1, 'Rating must be between 1 and 5.')
    .max(5, 'Rating must be between 1 and 5.'),
  message: z
    .string()
    .trim()
    .min(10, 'Testimonial message must be at least 10 characters.')
    .max(500, 'Testimonial message must be 500 characters or fewer.'),
  publication_consent: z.literal(true, {
    errorMap: () => ({
      message: 'Publication consent is required before submitting.',
    }),
  }),
  // Honeypot field — must stay empty for legitimate human submissions
  website: z.string().optional().default(''),
});

const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_SUBMISSIONS_PER_IP = 5;
const DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_BODY_BYTES = 8 * 1024;

const DEFAULT_ALLOWED_ORIGINS = [
  'https://testimonials-phi-seven.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

function normalizeOrigin(origin: string): string {
  return origin.trim().replace(/\/+$/, '');
}

function getAllowedOrigins(): string[] {
  const configured = Deno.env.get('ALLOWED_ORIGINS')?.trim();
  if (!configured) {
    return DEFAULT_ALLOWED_ORIGINS;
  }

  const parsed = configured
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

  if (parsed.includes('*')) {
    return ['*'];
  }

  return Array.from(new Set([...DEFAULT_ALLOWED_ORIGINS, ...parsed]));
}

function isOriginAllowed(
  origin: string | null,
  allowedOrigins: string[],
): boolean {
  if (!origin) return true;
  if (allowedOrigins.includes('*')) return true;
  return allowedOrigins.includes(normalizeOrigin(origin));
}

function buildCorsHeaders(
  origin: string | null,
  allowedOrigins: string[],
): Record<string, string> {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Headers':
      'authorization, x-client-info, apikey, content-type, x-supabase-api-version',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };

  if (allowedOrigins.includes('*')) {
    headers['Access-Control-Allow-Origin'] = '*';
  } else if (origin && allowedOrigins.includes(normalizeOrigin(origin))) {
    headers['Access-Control-Allow-Origin'] = normalizeOrigin(origin);
  } else if (!origin && allowedOrigins.length > 0) {
    headers['Access-Control-Allow-Origin'] = allowedOrigins[0];
  }

  return headers;
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  corsHeaders: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json',
    },
  });
}

function sanitizeText(value: string): string {
  const cleaned = Array.from(value)
    .filter((char) => {
      const code = char.charCodeAt(0);
      return code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127);
    })
    .join('');

  return cleaned.replace(/\r\n/g, '\n').trim();
}

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function extractClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return (
    req.headers.get('cf-connecting-ip')?.trim() ||
    req.headers.get('x-real-ip')?.trim() ||
    'unknown'
  );
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin');
  const allowedOrigins = getAllowedOrigins();
  const corsHeaders = buildCorsHeaders(origin, allowedOrigins);

  try {
    if (!isOriginAllowed(origin, allowedOrigins)) {
      console.warn('[submit-testimonial] origin_rejected', { origin });
      return jsonResponse({ error: 'Origin not allowed.' }, 403, corsHeaders);
    }

    if (req.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (req.method !== 'POST') {
      return jsonResponse({ error: 'Method not allowed.' }, 405, corsHeaders);
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse(
        { error: 'Server configuration error.' },
        500,
        corsHeaders,
      );
    }

    let rawBody: string;
    try {
      rawBody = await req.text();
    } catch {
      return jsonResponse({ error: 'Invalid request body.' }, 400, corsHeaders);
    }

    if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
      return jsonResponse({ error: 'Payload too large.' }, 413, corsHeaders);
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawBody);
    } catch {
      return jsonResponse({ error: 'Malformed JSON payload.' }, 400, corsHeaders);
    }

    const validation = submissionSchema.safeParse(parsedJson);
    if (!validation.success) {
      const firstIssue = validation.error.issues[0];
      return jsonResponse(
        {
          error: firstIssue?.message ?? 'Validation failed.',
        },
        400,
        corsHeaders,
      );
    }

    const data = validation.data;

    // Honeypot spam trap
    if (data.website && data.website.trim().length > 0) {
      return jsonResponse({ error: 'Submission rejected.' }, 400, corsHeaders);
    }

    const clientName = sanitizeText(data.client_name);
    const companyName = data.company_name
      ? sanitizeText(data.company_name) || null
      : null;
    const projectName = sanitizeText(data.project_name);
    const message = sanitizeText(data.message);

    if (clientName.length < 1 || projectName.length < 1 || message.length < 10) {
      return jsonResponse(
        { error: 'Please provide valid non-empty feedback details.' },
        400,
        corsHeaders,
      );
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const salt = Deno.env.get('RATE_LIMIT_SALT') ?? supabaseUrl;
    const ipHash = await sha256Hex(`${salt}:${extractClientIp(req)}`);
    const fingerprint = await sha256Hex(
      `${clientName.toLowerCase()}|${projectName.toLowerCase()}|${message.toLowerCase()}`,
    );

    const rateWindowIso = new Date(Date.now() - RATE_LIMIT_WINDOW_MS).toISOString();
    const { count: recentIpCount, error: rateError } = await supabaseAdmin
      .from('submission_rate_limits')
      .select('id', { count: 'exact', head: true })
      .eq('ip_hash', ipHash)
      .gte('created_at', rateWindowIso);

    if (rateError) {
      console.error('[submit-testimonial] rate_limit_query_error', {
        code: rateError.code,
        message: rateError.message,
      });
      return jsonResponse(
        { error: 'Unable to process submission right now.' },
        500,
        corsHeaders,
      );
    }

    if ((recentIpCount ?? 0) >= MAX_SUBMISSIONS_PER_IP) {
      return jsonResponse(
        { error: 'Too many submissions. Please try again later.' },
        429,
        corsHeaders,
      );
    }

    const dupWindowIso = new Date(Date.now() - DUPLICATE_WINDOW_MS).toISOString();
    const { count: dupCount, error: dupError } = await supabaseAdmin
      .from('submission_rate_limits')
      .select('id', { count: 'exact', head: true })
      .eq('fingerprint', fingerprint)
      .gte('created_at', dupWindowIso);

    if (dupError) {
      console.error('[submit-testimonial] duplicate_check_error', {
        code: dupError.code,
        message: dupError.message,
      });
      return jsonResponse(
        { error: 'Unable to process submission right now.' },
        500,
        corsHeaders,
      );
    }

    if ((dupCount ?? 0) > 0) {
      return jsonResponse(
        { error: 'This testimonial has already been submitted.' },
        409,
        corsHeaders,
      );
    }

    // Record rate-limit entry before insert
    const { error: rlInsertError } = await supabaseAdmin
      .from('submission_rate_limits')
      .insert({ ip_hash: ipHash, fingerprint });

    if (rlInsertError) {
      console.error('[submit-testimonial] rate_limit_insert_error', {
        code: rlInsertError.code,
        message: rlInsertError.message,
      });
      return jsonResponse(
        { error: 'Unable to process submission right now.' },
        500,
        corsHeaders,
      );
    }

    // Mass-assignment safe insert: explicitly list allowed fields and hardcode status = 'pending'
    const { error: insertError } = await supabaseAdmin.from('testimonials').insert({
      client_name: clientName,
      company_name: companyName,
      project_name: projectName,
      rating: data.rating,
      message,
      publication_consent: true,
      status: 'pending',
    });

    if (insertError) {
      console.error('[submit-testimonial] testimonial_insert_error', {
        code: insertError.code,
        message: insertError.message,
      });
      return jsonResponse(
        { error: 'Could not save testimonial. Please check your inputs and try again.' },
        400,
        corsHeaders,
      );
    }

    return jsonResponse(
      {
        ok: true,
        message: 'Your testimonial has been submitted and is pending review.',
      },
      201,
      corsHeaders,
    );
  } catch {
    return jsonResponse(
      { error: 'Unexpected error while processing your submission.' },
      500,
      corsHeaders,
    );
  }
});
