import { httpAction } from "../_generated/server";

export default httpAction(async () => {
  return new Response(
    JSON.stringify({
      ok: true,
      service: "zest",
      now: Date.now()
    }),
    {
      headers: {
        "content-type": "application/json; charset=utf-8"
      }
    },
  );
});
