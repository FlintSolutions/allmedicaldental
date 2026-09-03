export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="pt-20 min-h-[100vh] bg-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm md:max-w-xl lg:max-w-2xl">
        {children}
      </div>
    </div>
  )
}