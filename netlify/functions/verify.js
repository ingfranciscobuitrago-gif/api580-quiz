const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

exports.handler = async (event) => {
  const h = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Content-Type': 'application/json' };
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers: h, body: '' };

  const { key, token, deviceId } = JSON.parse(event.body || '{}');
  if (!key || !token || !deviceId) return { statusCode: 200, headers: h, body: JSON.stringify({ valid: false }) };

  const { data } = await supabase.from('sessions').select('token, device_id').eq('key', key.toUpperCase()).single();
  const valid = data && data.token === token && data.device_id === deviceId;
  return { statusCode: 200, headers: h, body: JSON.stringify({ valid: !!valid }) };
};

Clic en "Commit new file"

Paso 2 — Crear logout.js

Clic en "Add file" → "Create new file"
Nombre: logout.js
Pega:

javascriptconst { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

exports.handler = async (event) => {
  const h = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Content-Type': 'application/json' };
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers: h, body: '' };

  const { key, token, deviceId } = JSON.parse(event.body || '{}');
  if (!key || !token) return { statusCode: 200, headers: h, body: JSON.stringify({ ok: true }) };

  const { data } = await supabase.from('sessions').select('token, device_id').eq('key', key.toUpperCase()).single();
  if (data && data.token === token && data.device_id === deviceId)
    await supabase.from('sessions').update({ token: '' }).eq('key', key.toUpperCase());

  return { statusCode: 200, headers: h, body: JSON.stringify({ ok: true }) };
};
