const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
const VALID_KEYS = ['MFMB3103', 'FJBC3003', 'MABM0907'];

exports.handler = async (event) => {
  const h = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Content-Type': 'application/json' };
  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers: h, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: h, body: JSON.stringify({ error: 'Method not allowed' }) };

  const { key, deviceId } = JSON.parse(event.body || '{}');
  const upperKey = (key || '').toUpperCase().trim();

  if (!VALID_KEYS.includes(upperKey))
    return { statusCode: 401, headers: h, body: JSON.stringify({ error: 'Clave de acceso inválida.' }) };
  if (!deviceId)
    return { statusCode: 400, headers: h, body: JSON.stringify({ error: 'Device ID requerido.' }) };

  const { data: existing } = await supabase.from('sessions').select('device_id, token').eq('key', upperKey).single();

  if (existing) {
    if (existing.device_id !== deviceId)
      return { statusCode: 403, headers: h, body: JSON.stringify({ error: 'Esta clave ya está registrada en otro dispositivo. No se puede compartir.' }) };
    const token = Math.random().toString(36).slice(2) + Date.now().toString(36);
    await supabase.from('sessions').update({ token, last_login: new Date().toISOString() }).eq('key', upperKey);
    return { statusCode: 200, headers: h, body: JSON.stringify({ token, key: upperKey }) };
  }

  const token = Math.random().toString(36).slice(2) + Date.now().toString(36);
  const { error } = await supabase.from('sessions').insert({ key: upperKey, device_id: deviceId, token, created_at: new Date().toISOString(), last_login: new Date().toISOString() });
  if (error) return { statusCode: 500, headers: h, body: JSON.stringify({ error: 'Error de sesión.' }) };
  return { statusCode: 200, headers: h, body: JSON.stringify({ token, key: upperKey }) };
};
