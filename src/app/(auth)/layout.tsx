export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100vh] bg-white flex items-center justify-center px-4 py-12 pt-[65px]">
      <div className="w-full max-w-sm md:max-w-xl lg:max-w-2xl">
        {children}
      </div>
    </div>
  )
}