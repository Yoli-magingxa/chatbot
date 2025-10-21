import Image from "next/image"

interface LogoProps {
  size?: "sm" | "md" | "lg"
  showText?: boolean
}

export function Logo({ size = "md", showText = true }: LogoProps) {
  const dimensions = {
    sm: { width: 32, height: 32 },
    md: { width: 40, height: 40 },
    lg: { width: 56, height: 56 },
  }

  const textSize = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
  }

  return (
    <div className="flex items-center gap-3">
      <Image
        src="/logo.jpg"
        alt="Izingcweti ICT Solutions Logo"
        width={dimensions[size].width}
        height={dimensions[size].height}
        className="rounded-lg"
      />
      {showText && (
        <div>
          <h1 className={`font-bold leading-tight ${textSize[size]}`}>Izingcweti ICT Solutions</h1>
          <p className="text-xs text-muted-foreground">Stakeholder Engagement Platform</p>
        </div>
      )}
    </div>
  )
}
