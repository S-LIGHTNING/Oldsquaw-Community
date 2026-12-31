let DOMPurifyPromise: Promise<(typeof import("dompurify"))["default"]> | null = null

export function importDOMPurify() {
    if (DOMPurifyPromise === null) {
        DOMPurifyPromise = (async () => {
            const DOMPurify = (await import("dompurify")).default
            DOMPurify.addHook("afterSanitizeAttributes", (node) => {
                if (node.tagName === "A") {
                    node.setAttribute("target", "_blank")
                    node.setAttribute("rel", "noopener noreferrer")
                }
            })
            return DOMPurify
        })()
    }
    return DOMPurifyPromise
}
