import { query } from "../_generated/server";

export default query({
  args: {},
  handler: async () => {
    return {
      ok: true,
      service: "zest",
      now: Date.now()
    };
  }
});
