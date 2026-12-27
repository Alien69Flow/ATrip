import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

type BookingPayload = {
  email: string;
  title: string;
  type: string;
  date: string;
  price: number;
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const payload: BookingPayload = await req.json();
    if (!payload?.email || !payload?.title || typeof payload?.price !== "number") {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const subject = `A Trip — Resumen de tu reserva: ${payload.title}`;
    const body = [
      "Gracias por reservar con A Trip.",
      "",
      `Alojamiento/servicio: ${payload.title}`,
      `Tipo: ${payload.type}`,
      `Fecha: ${payload.date}`,
      `Total pagado: ${payload.price} EUR`,
      "",
      "Nos vemos en la próxima aventura.",
      "El equipo de A Trip · AlienFlowSpace DAO",
    ].join("\n");

    // Queue the summary. Status 'queued' until a mail provider delivers it;
    // the row gives full traceability in the email_log table.
    const { error: insertError } = await supabase
      .from("email_log")
      .insert({ to_email: payload.email, subject, body, status: "queued" });
    if (insertError) throw insertError;

    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Unexpected error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
