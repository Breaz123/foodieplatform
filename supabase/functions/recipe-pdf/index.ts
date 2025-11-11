// Placeholder Supabase Edge Function
// TODO: Implement PDF rendering with @react-pdf/renderer and watermark overlay.

export const main = async (request: Request): Promise<Response> => {
  const { searchParams } = new URL(request.url);
  const recipeId = searchParams.get('recipeId');

  if (!recipeId) {
    return new Response(JSON.stringify({ error: 'Missing recipeId' }), {
      status: 400,
      headers: { 'content-type': 'application/json' }
    });
  }

  return new Response(
    JSON.stringify({
      recipeId,
      status: 'not-implemented',
      generatedAt: new Date().toISOString()
    }),
    {
      status: 200,
      headers: { 'content-type': 'application/json' }
    }
  );
};

