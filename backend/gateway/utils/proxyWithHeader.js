import proxy from "express-http-proxy"

export const proxyWithHeader = (serviceUrl) => {
    return proxy(serviceUrl, {
        // Stream the body. Reading it as text here damages uploaded files.
        parseReqBody: false,
        proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
            // Never trust an id sent by the browser.
            delete proxyReqOpts.headers["x-user-id"]
            if (srcReq.user) {
                proxyReqOpts.headers["x-user-id"] = srcReq.user.userId
            }
            return proxyReqOpts
        }
    })
}
