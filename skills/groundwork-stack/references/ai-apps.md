# AI and LLM apps

Required whenever the product calls a language model. Fill the AI section of the architecture completely.

- **Server only.** Model calls run in server code. The provider key never reaches the browser or app bundle.
- **Streaming** on for anything chat-like.
- **Prompts** live as versioned files in the repo (for example `prompts/`), not strings scattered through code.
- **Evals:** a small `evals/` folder with 10 to 30 real example inputs and what a good answer must contain. Run it before changing a prompt or model.
- **Cost per request:** input tokens times input price, plus output tokens times output price. Show the arithmetic. Take prices from the provider's pricing page if you can check it, otherwise mark them as assumptions to check.
- **Limits:** a per-user rate limit, a maximum input length, `max_tokens` on every call, and a monthly spend limit at the provider.
- **Model choice:** default to a smaller, cheaper model. Use a larger one only where evals show it is needed.
- **Output is untrusted:** render it as text, validate structured output with a schema, and never let a model run SQL, shell commands or payments without a server-side check.
- **Privacy:** say in the privacy notice what is sent to the model, and store conversations no longer than needed.
