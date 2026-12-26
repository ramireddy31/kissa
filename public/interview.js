// A spoken interview with Kissa. The questions come from a Sarvam Voice Agent, and the answers become the memory.
import { toMemory } from "./memory.js";
import { BrowserAudioInterface, ConversationAgent, InteractionType } from "./voice-agents-sdk.js";

const LIMIT = 5 * 60_000; // One call.

export async function startInterview({ language, onLine, onState, onEnd }) {
  const talk = [];
  let over = false;
  const finish = async () => {
    if (over) return;
    over = true; clearTimeout(timer);
    await agent.stop().catch(() => {});
    onEnd(toMemory(talk), talk.length);
  };
  const agent = new ConversationAgent({
    apiKey: "kept-on-the-server",
    baseUrl: `${location.origin}/api/interview/`,
    config: {
      org_id: "kissa", workspace_id: "kissa", app_id: "kissa", // The server fills in the real ones.
      user_identifier: "kissa-visitor", user_identifier_type: "custom",
      interaction_type: InteractionType.CALL, input_sample_rate: 16000, output_sample_rate: 16000,
      initial_language_name: language,
    },
    audioInterface: new BrowserAudioInterface(16000),
    transcriptCallback: async ({ role, content }) => { if (content?.trim()) { talk.push({ role, text: content.trim() }); onLine(role, content.trim()); } },
    stateCallback: async (state) => onState(state),
    endCallback: async () => finish(),
  });
  const timer = setTimeout(finish, LIMIT);
  try {
    await agent.start();
    if (!(await agent.waitForConnect(12))) throw new Error("not connected");
  } catch (e) {
    over = true; clearTimeout(timer); await agent.stop().catch(() => {});
    throw e;
  }
  return finish;
}
