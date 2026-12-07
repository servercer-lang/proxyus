self.__uv$config = {
  prefix: "/core/view/",
  encodeUrl: Ultraviolet.codec.xor.encode,
  decodeUrl: Ultraviolet.codec.xor.decode,
  handler: "/core/uv.handler.js",
  client: "/core/uv.client.js",
  bundle: "/core/uv.bundle.js",
  config: "/core/config.js",
  sw: "/core/uv.sw.js",
};