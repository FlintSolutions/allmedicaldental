/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @next/next/no-img-element */
"use client"
import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { Search, Clock, X, BookOpen } from "lucide-react"
import { getBlogPosts, type BlogResponse } from "./actions"

type Props = {
    initialData: BlogResponse
    imgBase: string
}

function Skeleton({ className = "" }: { className?: string }) {
    return <div className={`bg-gray-100 rounded animate-pulse ${className}`} />
}

function LoadingSkeleton() {
    return (
        <div className="w-[90%] mx-auto">
            <div className="grid grid-cols-12 gap-6 mt-10">
                <div className="col-span-12 lg:col-span-8">
                    <Skeleton className="aspect-[16/9] w-full mb-5" />
                    <Skeleton className="h-3 w-20 mb-4" />
                    <Skeleton className="h-10 w-full mb-2" />
                    <Skeleton className="h-10 w-3/4 mb-5" />
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-2/3" />
                </div>
                <div className="col-span-12 lg:col-span-4 space-y-8 lg:border-l lg:border-gray-100 lg:pl-6">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="flex gap-4">
                            <Skeleton className="w-24 h-16 flex-shrink-0 rounded" />
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-3 w-16" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-3/4" />
                                <Skeleton className="h-3 w-20" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="border-t border-gray-100 mt-12 pt-10 grid grid-cols-12 gap-6">
                {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="col-span-12 sm:col-span-6 lg:col-span-4">
                        <Skeleton className="aspect-[4/3] w-full rounded mb-4" />
                        <Skeleton className="h-3 w-16 mb-2" />
                        <Skeleton className="h-5 w-full mb-1" />
                        <Skeleton className="h-5 w-3/4 mb-3" />
                        <Skeleton className="h-3 w-24" />
                    </div>
                ))}
            </div>
        </div>
    )
}

const Logo = () => (
    <svg height="14" viewBox="0 0 1744 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M494.177 135.571V3.48946H497.077C506.741 3.48946 516.084 3.48946 525.748 3.48946C528.003 3.48946 528.97 4.13372 529.936 6.06663C543.788 32.8051 557.963 59.8658 572.137 86.604C572.46 87.2486 573.104 88.215 573.748 89.1814C574.393 88.215 574.715 87.5704 575.037 86.604C589.212 59.8658 603.386 32.8051 617.239 6.06663C618.205 4.13372 619.172 3.48946 621.427 3.48946C631.091 3.48946 640.434 3.48946 650.098 3.48946H652.997V135.571H621.749V63.4095C621.749 63.4095 621.427 63.4095 621.104 63.4095C620.782 64.0538 620.138 65.0202 619.816 65.6645C609.829 83.383 600.165 101.101 590.178 119.141C589.212 121.074 587.923 121.719 585.668 121.719C577.614 121.719 569.56 121.719 561.184 121.719C558.93 121.719 557.963 121.074 556.674 119.141C547.01 101.424 537.023 83.7048 527.037 65.6645C526.714 65.0202 526.07 64.376 525.426 63.4095V135.571H493.855H494.177Z" fill="#2579C8" />
        <path d="M801.834 135.894V54.3899H833.399V107.545C834.045 107.545 834.69 107.545 835.335 107.545C848.863 107.545 862.391 107.545 875.927 107.545C887.519 107.545 897.51 103.357 905.883 94.6587C919.738 80.4845 918.129 54.3899 902.665 41.8261C893.965 34.7388 884.301 31.8394 873.346 31.8394C850.799 31.8394 827.926 31.8394 805.371 31.8394H802.153V3.8123C802.798 3.8123 803.443 3.8123 803.762 3.8123C828.571 3.8123 853.373 3.8123 878.182 3.8123C897.829 4.13445 915.547 11.2218 929.402 25.7185C941.321 38.2824 946.476 53.4235 946.476 70.4974C946.476 100.458 927.147 122.364 901.374 131.384C892.674 134.283 883.655 135.894 874.637 135.894C851.118 135.894 827.599 135.894 803.762 135.894C803.117 135.894 802.471 135.894 801.834 135.894Z" fill="#2579C8" />
        <path d="M0.322146 135.894C0.966449 134.605 1.2886 133.961 1.61075 133.317C22.5505 91.115 43.4904 48.5912 64.108 6.38952C65.0745 4.45661 66.0409 3.81235 67.9738 3.81235C76.3497 3.81235 84.7254 3.81235 93.4238 3.81235C95.3566 3.81235 96.0012 4.45659 96.9676 6.06735C117.907 48.5912 138.847 91.115 159.787 133.639C160.109 134.284 160.431 135.25 160.753 136.216C159.787 136.216 159.142 136.216 158.499 136.216C148.834 136.216 139.169 136.216 129.505 136.216C127.894 136.216 126.928 135.572 126.283 134.284C122.417 125.908 118.229 117.854 114.364 109.478C113.719 107.867 112.753 107.223 110.82 107.223C90.5246 107.223 69.9067 107.223 49.6113 107.223C48.0005 107.223 47.034 107.867 46.0676 109.478C42.2018 117.531 38.3359 125.585 34.4702 133.961C33.8259 135.572 32.8594 136.216 31.2486 136.216C20.9398 136.216 10.631 136.216 0 136.216M100.189 78.8735C93.7457 65.3431 87.3027 52.1349 80.8598 38.6046C74.4169 52.1349 67.9738 65.3431 61.5308 78.8735H100.189Z" fill="#2579C8" />
        <path d="M1148.15 25.7175C1141.38 33.7713 1134.94 41.1808 1128.17 48.9124C1127.53 48.5902 1127.21 47.9459 1126.89 47.6238C1114.33 33.4492 1098.53 28.939 1080.5 30.8719C1073.41 31.5162 1066.64 33.4491 1060.2 36.9928C1047.63 44.0801 1040.87 54.7111 1040.87 69.5301C1040.87 84.0267 1047 95.6243 1059.88 102.067C1079.85 112.054 1099.51 111.732 1118.51 99.4899C1122.05 97.2353 1124.63 94.0134 1128.17 90.7923C1134.62 98.2017 1141.38 105.933 1148.15 113.987C1141.71 120.43 1134.62 125.906 1126.56 130.094C1113.03 137.504 1098.22 140.081 1083.07 139.115C1067.93 138.148 1053.76 134.282 1040.87 125.906C1024.12 114.953 1013.17 99.4899 1010.59 79.1945C1007.05 50.201 1018 27.3283 1042.8 12.1872C1071.8 -5.53108 1112.39 -4.56469 1141.38 19.2745C1143.64 21.2074 1145.89 23.4624 1148.47 25.7175" fill="#2579C8" />
        <path d="M1317.6 135.894C1306.65 135.894 1296.01 135.894 1285.7 135.894C1283.78 135.894 1283.45 134.605 1283.13 133.317C1270.57 107.545 1258.32 81.451 1245.76 55.6786C1243.18 50.2019 1240.28 44.4031 1237.38 38.2823C1236.74 39.5709 1236.09 40.5375 1235.77 41.1818C1221.27 71.4639 1206.46 102.068 1191.96 132.351C1190.99 134.605 1189.71 135.572 1187.13 135.25C1178.11 135.25 1168.76 135.25 1159.74 135.25H1156.84C1157.17 134.284 1157.49 133.317 1157.81 132.673C1178.75 90.1486 1199.69 47.9469 1220.63 5.42297C1221.6 3.49007 1222.57 2.84573 1224.5 3.16788C1232.87 3.16788 1241.57 3.16788 1249.95 3.16788C1251.56 3.16788 1252.2 3.49005 1253.17 5.1008C1274.43 47.9469 1295.37 90.7931 1316.63 133.639C1316.63 134.284 1316.96 134.605 1317.28 135.572" fill="#2579C8" />
        <path d="M208.43 107.545H293.155V135.572H177.181V3.81235H208.43V107.545Z" fill="#2579C8" />
        <path d="M425.883 107.545V135.573H309.586V2.20182H340.834V107.545H425.883Z" fill="#2579C8" />
        <path d="M1364.95 107.545H1450V135.572H1333.7V3.8123H1364.95V107.545Z" fill="#2579C8" />
        <path d="M993.513 3.81235H962.266V135.894H993.513V3.81235Z" fill="#2579C8" />
        <path d="M785.721 107.545H669.425V135.573H785.721V107.545Z" fill="#2579C8" />
        <path d="M785.4 3.81235H669.425V31.8394H785.4V3.81235Z" fill="#2579C8" />
        <path d="M771.547 55.6778H669.425V83.7048H771.547V55.6778Z" fill="#2579C8" />
        <path d="M1486 134.976V65.1578H1516.27C1521.59 65.1578 1526.06 65.8738 1529.67 67.3056C1533.31 68.7374 1536.05 70.7601 1537.89 73.3737C1539.75 75.9874 1540.68 79.0669 1540.68 82.6124C1540.68 85.1806 1540.11 87.5215 1538.98 89.6351C1537.86 91.7488 1536.3 93.5215 1534.27 94.9533C1532.25 96.3624 1529.89 97.3397 1527.18 97.8851V98.5669C1530.18 98.6806 1532.91 99.4419 1535.36 100.851C1537.82 102.237 1539.77 104.158 1541.23 106.612C1542.68 109.044 1543.41 111.908 1543.41 115.203C1543.41 119.021 1542.41 122.419 1540.41 125.396C1538.43 128.374 1535.61 130.715 1531.95 132.419C1528.3 134.124 1523.93 134.976 1518.86 134.976H1486ZM1504.95 119.84H1513.82C1517 119.84 1519.39 119.249 1520.98 118.067C1522.57 116.862 1523.36 115.09 1523.36 112.749C1523.36 111.112 1522.99 109.726 1522.24 108.59C1521.49 107.453 1520.42 106.59 1519.03 105.999C1517.67 105.408 1516.02 105.112 1514.09 105.112H1504.95V119.84ZM1504.95 93.3851H1512.73C1514.39 93.3851 1515.85 93.1237 1517.12 92.601C1518.4 92.0783 1519.39 91.3283 1520.09 90.351C1520.82 89.351 1521.18 88.1351 1521.18 86.7033C1521.18 84.5442 1520.41 82.8965 1518.86 81.7601C1517.32 80.601 1515.36 80.0215 1513 80.0215H1504.95V93.3851Z" fill="#2579C8" />
        <path d="M1550.12 134.976V65.1578H1569.08V119.703H1597.31V134.976H1550.12Z" fill="#2579C8" />
        <path d="M1669.89 100.067C1669.89 107.84 1668.38 114.396 1665.35 119.737C1662.33 125.056 1658.25 129.09 1653.11 131.84C1647.98 134.567 1642.25 135.931 1635.93 135.931C1629.57 135.931 1623.82 134.556 1618.68 131.806C1613.57 129.033 1609.5 124.987 1606.48 119.669C1603.48 114.328 1601.98 107.794 1601.98 100.067C1601.98 92.2942 1603.48 85.7488 1606.48 80.4306C1609.5 75.0897 1613.57 71.0556 1618.68 68.3283C1623.82 65.5783 1629.57 64.2033 1635.93 64.2033C1642.25 64.2033 1647.98 65.5783 1653.11 68.3283C1658.25 71.0556 1662.33 75.0897 1665.35 80.4306C1668.38 85.7488 1669.89 92.2942 1669.89 100.067ZM1650.39 100.067C1650.39 95.8851 1649.83 92.3624 1648.72 89.4987C1647.63 86.6124 1646 84.4306 1643.84 82.9533C1641.7 81.4533 1639.07 80.7033 1635.93 80.7033C1632.8 80.7033 1630.15 81.4533 1627.99 82.9533C1625.85 84.4306 1624.23 86.6124 1623.11 89.4987C1622.02 92.3624 1621.48 95.8851 1621.48 100.067C1621.48 104.249 1622.02 107.783 1623.11 110.669C1624.23 113.533 1625.85 115.715 1627.99 117.215C1630.15 118.692 1632.8 119.431 1635.93 119.431C1639.07 119.431 1641.7 118.692 1643.84 117.215C1646 115.715 1647.63 113.533 1648.72 110.669C1649.83 107.783 1650.39 104.249 1650.39 100.067Z" fill="#2579C8" />
        <path d="M1724 88.2033C1723.7 86.9987 1723.24 85.9419 1722.6 85.0328C1721.96 84.101 1721.17 83.3169 1720.21 82.6806C1719.28 82.0215 1718.19 81.5328 1716.94 81.2147C1715.71 80.8737 1714.36 80.7033 1712.88 80.7033C1709.7 80.7033 1706.99 81.4647 1704.74 82.9874C1702.51 84.5101 1700.8 86.7033 1699.62 89.5669C1698.46 92.4306 1697.88 95.8851 1697.88 99.9306C1697.88 104.021 1698.44 107.521 1699.55 110.431C1700.67 113.34 1702.33 115.567 1704.53 117.112C1706.74 118.658 1709.47 119.431 1712.75 119.431C1715.63 119.431 1718.03 119.01 1719.94 118.169C1721.87 117.328 1723.32 116.135 1724.27 114.59C1725.22 113.044 1725.7 111.226 1725.7 109.135L1728.97 109.476H1713.02V95.976H1743.97V105.658C1743.97 112.021 1742.62 117.465 1739.92 121.987C1737.24 126.487 1733.53 129.942 1728.8 132.351C1724.1 134.737 1718.7 135.931 1712.61 135.931C1705.82 135.931 1699.85 134.487 1694.71 131.601C1689.58 128.715 1685.57 124.601 1682.68 119.26C1679.82 113.919 1678.38 107.567 1678.38 100.203C1678.38 94.4306 1679.26 89.3169 1681.01 84.8624C1682.78 80.4078 1685.24 76.6465 1688.37 73.5783C1691.51 70.4874 1695.13 68.1578 1699.25 66.5897C1703.36 64.9987 1707.77 64.2033 1712.47 64.2033C1716.61 64.2033 1720.45 64.7942 1724 65.976C1727.57 67.1351 1730.71 68.7942 1733.44 70.9533C1736.19 73.0897 1738.41 75.6238 1740.09 78.5556C1741.77 81.4874 1742.79 84.7033 1743.16 88.2033H1724Z" fill="#2579C8" />
    </svg>
)

export default function BlogClient({ initialData, imgBase }: Props) {
    const [data, setData] = useState<BlogResponse>(initialData)
    const [loading, setLoading] = useState(false)
    const [search, setSearch] = useState("")
    const [page, setPage] = useState(1)
    const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
    const didMount = useRef(false)

    const featured = !search && page === 1 && data.posts.length > 0 ? data.posts[0] : null
    const sidebar = !search && page === 1 ? data.posts.slice(1, 4) : []
    const grid = !search && page === 1 ? data.posts.slice(4) : data.posts

    const load = async (s: string, p: number) => {
        setLoading(true)
        const result = await getBlogPosts({ search: s || undefined, page: p, limit: 9 })
        setData(result)
        setLoading(false)
    }

    useEffect(() => {
        if (!didMount.current) { didMount.current = true; return }
        if (searchTimeout.current) clearTimeout(searchTimeout.current)
        searchTimeout.current = setTimeout(() => { setPage(1); load(search, 1) }, 350)
        return () => { if (searchTimeout.current) clearTimeout(searchTimeout.current) }
    }, [search])

    useEffect(() => {
        if (!didMount.current) return
        load(search, page)
        window.scrollTo({ top: 0, behavior: "smooth" })
    }, [page])

    const fmt = (d: string) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
    const fmtShort = (d: string) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })

    return (
        <div className="min-h-screen bg-white pt-14 lg:pt-16 pb-20 lg:pb-0">
            <div className="border-b border-gray-200 bg-white sticky top-14 lg:top-16 z-30">
                <div className="w-[90%] mx-auto py-4 flex items-center justify-between gap-6">
                    <Link href="/" className="hidden lg:block flex-shrink-0">
                        <Logo />
                    </Link>
                    <div className="relative w-full lg:w-1/2">
                        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Rechercher un article..."
                            className="w-full pl-9 pr-8 py-2.5 rounded-full border border-gray-200 bg-gray-50 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-gray-400 focus:bg-white transition-all"
                        />
                        {search && (
                            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-800 cursor-pointer">
                                <X size={13} />
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {loading ? (
                <LoadingSkeleton />
            ) : data.posts.length === 0 ? (
                <div className="w-[90%] mx-auto py-28 text-center">
                    <BookOpen size={22} className="text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-400 text-sm">Aucun article trouvé</p>
                    {search && (
                        <button onClick={() => setSearch("")} className="mt-4 text-sm text-gray-700 underline underline-offset-2 cursor-pointer">
                            Effacer la recherche
                        </button>
                    )}
                </div>
            ) : (
                <AnimatePresence mode="wait">
                    <motion.div key={`${search}-${page}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>

                        {featured && (
                            <div className="w-[90%] mx-auto">
                                <div className="grid grid-cols-12 gap-0 border-b border-gray-100 py-10">
                                    <div className="col-span-12 lg:col-span-8 lg:pr-10 lg:border-r lg:border-gray-100">
                                        <Link href={`/blog/${featured.slug}`} className="group block">
                                            {featured.cover && (
                                                <div className="aspect-[16/9] overflow-hidden mb-7 bg-gray-50">
                                                    <img
                                                        src={`${imgBase}${featured.cover}`}
                                                        alt={featured.title}
                                                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700"
                                                    />
                                                </div>
                                            )}
                                            <div className="flex flex-wrap items-center gap-2 mb-4">
                                                {featured.tags && featured.tags.split(",").slice(0, 3).map(t => (
                                                    <span key={t} className="text-[10px] font-bold uppercase tracking-widest text-gray-500 border border-gray-200 px-3 py-1 rounded-full">
                                                        {t.trim()}
                                                    </span>
                                                ))}
                                                {/* <span className="text-[10px] font-bold uppercase tracking-widest text-white bg-gray-900 px-3 py-1 rounded-full">
                                                    À la une
                                                </span> */}
                                            </div>
                                            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight mb-4 group-hover:text-gray-600 transition-colors duration-200">
                                                {featured.title}
                                            </h2>
                                            {featured.excerpt && (
                                                <p className="text-gray-500 text-base leading-relaxed mb-5">{featured.excerpt}</p>
                                            )}
                                            <div className="flex items-center gap-3 text-xs text-gray-400">
                                                <span>{fmt(featured.createdAt)}</span>
                                                {featured.readTime > 0 && (
                                                    <>
                                                        <span className="text-gray-200">·</span>
                                                        <span className="flex items-center gap-1"><Clock size={10} />{featured.readTime} min</span>
                                                    </>
                                                )}
                                            </div>
                                        </Link>
                                    </div>

                                    {sidebar.length > 0 && (
                                        <div className="col-span-12 lg:col-span-4 lg:pl-10 mt-8 lg:mt-0 divide-y divide-gray-100">
                                            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-gray-400 pb-5">Derniers articles</p>
                                            {sidebar.map(post => (
                                                <Link key={post.id} href={`/blog/${post.slug}`} className="group flex gap-4 py-5">
                                                    {post.cover ? (
                                                        <div className="w-24 flex-shrink-0 overflow-hidden bg-gray-50 rounded-sm aspect-[16/9]">
                                                            <img src={`${imgBase}${post.cover}`} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                                        </div>
                                                    ) : (
                                                        <div className="w-24 flex-shrink-0 bg-gray-50 rounded-sm aspect-[16/9] flex items-center justify-center">
                                                            <BookOpen size={14} className="text-gray-300" />
                                                        </div>
                                                    )}
                                                    <div className="flex-1 min-w-0">
                                                        {post.tags && (
                                                            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">
                                                                {post.tags.split(",")[0].trim()}
                                                            </p>
                                                        )}
                                                        <h3 className="font-serif text-sm font-bold text-gray-900 leading-snug line-clamp-2 group-hover:text-gray-500 transition-colors mb-1.5">
                                                            {post.title}
                                                        </h3>
                                                        <p className="text-[11px] text-gray-400">{fmtShort(post.createdAt)}</p>
                                                    </div>
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {grid.length > 0 && (
                            <div className="w-[90%] mx-auto pt-10 pb-16">
                                {featured && (
                                    <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-gray-400 mb-8 pb-5 border-b border-gray-100">
                                        Plus d&apos;articles
                                    </p>
                                )}
                                <div className="grid grid-cols-12 gap-8">
                                    {grid.map((post, i) => {
                                        const isWide = i === 0 && grid.length >= 3
                                        return (
                                            <motion.div
                                                key={post.id}
                                                initial={{ opacity: 0, y: 8 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.3, delay: i * 0.05 }}
                                                className={isWide ? "col-span-12 sm:col-span-6" : "col-span-12 sm:col-span-6 lg:col-span-4"}
                                            >
                                                <Link href={`/blog/${post.slug}`} className="group block">
                                                    <div className="aspect-[16/9] overflow-hidden mb-4 bg-gray-50">
                                                        {post.cover ? (
                                                            <img src={`${imgBase}${post.cover}`} alt={post.title} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center">
                                                                <BookOpen size={20} className="text-gray-300" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-1.5 mb-3">
                                                        {post.tags && post.tags.split(",").slice(0, 2).map(t => (
                                                            <span key={t} className="text-[10px] font-bold uppercase tracking-widest text-gray-500 border border-gray-200 px-2.5 py-0.5 rounded-full">
                                                                {t.trim()}
                                                            </span>
                                                        ))}
                                                    </div>
                                                    <h3 className={`font-serif font-bold text-gray-900 leading-tight mb-2 group-hover:text-gray-500 transition-colors line-clamp-2 ${isWide ? "text-2xl sm:text-3xl" : "text-xl"}`}>
                                                        {post.title}
                                                    </h3>
                                                    {post.excerpt && (
                                                        <p className="text-gray-400 text-sm leading-relaxed line-clamp-2 mb-3 hidden sm:block">
                                                            {post.excerpt}
                                                        </p>
                                                    )}
                                                    <div className="flex items-center gap-2.5 text-[11px] text-gray-400">
                                                        <span>{fmt(post.createdAt)}</span>
                                                        {post.readTime > 0 && (
                                                            <>
                                                                <span>·</span>
                                                                <span className="flex items-center gap-1"><Clock size={10} />{post.readTime} min</span>
                                                            </>
                                                        )}
                                                    </div>
                                                </Link>
                                            </motion.div>
                                        )
                                    })}
                                </div>
                            </div>
                        )}

                        {data.totalPages > 1 && (
                            <div className="w-[90%] mx-auto border-t border-gray-100 py-10 flex items-center justify-between">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="text-sm font-semibold text-gray-400 hover:text-gray-900 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                >
                                    ← Précédent
                                </button>
                                <p className="text-xs text-gray-400 font-mono">{page} / {data.totalPages}</p>
                                <button
                                    onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
                                    disabled={page === data.totalPages}
                                    className="text-sm font-semibold text-gray-400 hover:text-gray-900 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                >
                                    Suivant →
                                </button>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            )}
        </div>
    )
}