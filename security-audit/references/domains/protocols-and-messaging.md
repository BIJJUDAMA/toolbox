# Protocols, RPC, and messaging

Review identity and authorization at broker, consumer, and handler boundaries. Check message schema handling, replay protections, ordering or deduplication assumptions, acknowledgement, and dead-letter redaction. Trace config-dependent claims to config files.

Distinguish publisher confirms from consumer acknowledgements. Trace a durable change and its deduplication record to the acknowledgement. In an isolated fixture, deliver the same event twice and expect one business effect. A shared transaction wrapper can supply this guarantee. Record its commit boundary. [RabbitMQ acknowledgements](https://www.rabbitmq.com/docs/confirms)
