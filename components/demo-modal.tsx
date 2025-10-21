"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Play } from "lucide-react"

interface DemoModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DemoModal({ open, onOpenChange }: DemoModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">
            See <span className="text-[#FF6B35]">Izingcweti</span> in Action
          </DialogTitle>
          <p className="text-center text-muted-foreground mt-2">
            Watch how our chatbot system works for both stakeholders and business analysts
          </p>
        </DialogHeader>

        <div className="mt-6">
          <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden">
            <video controls className="w-full h-full" poster="/izingcweti-chatbot-demo-video-thumbnail.jpg">
              <source src="/demo-video.mp4" type="video/mp4" />
              <source src="/demo-video.webm" type="video/webm" />
              Your browser does not support the video tag.
            </video>

            {/* Fallback message if video is not available */}
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50 backdrop-blur-sm">
              <div className="text-center text-white p-8">
                <Play className="w-16 h-16 mx-auto mb-4 opacity-80" />
                <h3 className="text-xl font-semibold mb-2">Demo Video Coming Soon</h3>
                <p className="text-gray-300 mb-4">
                  Upload your demo video as{" "}
                  <code className="bg-gray-800 px-2 py-1 rounded">/public/demo-video.mp4</code>
                </p>
                <p className="text-sm text-gray-400">The video should demonstrate:</p>
                <ul className="text-sm text-gray-400 mt-2 space-y-1">
                  <li>• Client login and questionnaire interaction</li>
                  <li>• Business Analyst dashboard and management tools</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Video description */}
          <div className="mt-6 grid md:grid-cols-2 gap-4">
            <div className="bg-[#FFF5F0] rounded-lg p-4">
              <h4 className="font-semibold text-[#FF6B35] mb-2">Client Experience</h4>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Secure login with unique credentials</li>
                <li>• Interactive chat interface</li>
                <li>• Progress tracking and auto-save</li>
                <li>• Completion notifications</li>
              </ul>
            </div>
            <div className="bg-[#FFF5F0] rounded-lg p-4">
              <h4 className="font-semibold text-[#FF6B35] mb-2">Business Analyst Tools</h4>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Dashboard with real-time stats</li>
                <li>• Create and manage questionnaires</li>
                <li>• User management and assignment</li>
                <li>• View and analyze responses</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Button size="lg" className="bg-[#FF6B35] hover:bg-[#FF6B35]/90" onClick={() => onOpenChange(false)}>
            Get Started Now
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
