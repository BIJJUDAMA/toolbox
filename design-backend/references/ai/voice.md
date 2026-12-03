# Real-time voice and audio backends

Choose an architecture against end-of-turn to first playable audio, interruption behavior, language and noise conditions, tool requirements, and recording policy.

| Architecture | Use and verify |
| --- | --- |
| Streaming speech recognition → text model → speech synthesis | Choose when component substitution, transcripts, or precise text control matter. Measure buffering and startup cost across all stages. |
| Speech-to-speech | Choose when prosody and conversational latency matter. Verify tool controls, transcript availability, model interruption semantics, and degraded behavior. |
| Hybrid | Use separate media and control paths when the audio interaction needs fast output but durable actions need validated text or typed tools. Align turn and action IDs across both. |

Budget capture and network, jitter buffering, end-of-turn detection, model first response, synthesis, and first playback separately. Use a measured transport and audio format for the environment. Browser media, SIP/telephony bridges, and text/control channels have different requirements. Confirm codecs, sample rates, authentication, reconnect, and mobile or poor-network behavior.

Model listening, interpreting, speaking, interruption, tool wait, escalation, and end of session. On barge-in clear queued playback and cancel the active generation when supported. Keep track of what the user actually heard and avoid treating partial transcripts as final intent. Preserve durable tool calls independently of the media stream and reconcile uncertain outcomes after disconnect. Set bounded buffers and budgets so a slow peer does not block the whole call.

Test overlapping turns, pauses, packet loss, silence, slow tools, and restart during actions. Track interruption-to-silence, first audio latency, task outcome, transcript accuracy, and cost per completed session. Define recording consent, retention, redaction, and a transfer or text fallback where the product calls for it.
