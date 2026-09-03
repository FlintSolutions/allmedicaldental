"use client"
import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

export default function RouteLoader() {
    const pathname = usePathname()
    const isFirst = useRef(true)

    useEffect(() => {
        if (isFirst.current) {
            isFirst.current = false
            return
        }

        const div = document.createElement("div")
        div.style.cssText = `
            position: fixed;
            inset: 0;
            width: 100vw;
            height: 100vh;
            background: #ffffff;
            z-index: 49;
            opacity: 1;
            pointer-events: none;
            transition: opacity 0.4s ease-out;
        `
        document.body.appendChild(div)

        const timer = setTimeout(() => {
            div.style.opacity = "0"
            setTimeout(() => div.remove(), 400)
        }, 100)

        return () => {
            clearTimeout(timer)
            div.remove()
        }
    }, [pathname])

    return null
}