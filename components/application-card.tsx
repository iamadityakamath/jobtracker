"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { JobApplication } from "@/components/job-application-list"
import { EditApplicationDialog } from "@/components/edit-application-dialog"
import { Building, User, ExternalLink, FileText, StickyNote, Edit, Trash2 } from "lucide-react"

interface ApplicationCardProps {
  application: JobApplication
  onDragStart: (e: React.DragEvent, application: JobApplication) => void
  onUpdate: (application: JobApplication) => void
  onDelete: (id: string) => void
  onViewDetails: (application: JobApplication) => void
}

export function ApplicationCard({ application, onDragStart, onUpdate, onDelete, onViewDetails }: ApplicationCardProps) {
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't open modal if clicking on buttons
    if ((e.target as HTMLElement).closest("button")) {
      return
    }
    onViewDetails(application)
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  return (
    <>
      <Card
        draggable={true}
        onDragStart={(e) => onDragStart(e, application)}
        className={`cursor-pointer hover:shadow-md transition-all duration-200 bg-white border border-gray-200`}
        onClick={handleCardClick}
      >
        <CardHeader className="pb-2">
          <div className="flex justify-between items-start">
            <CardTitle className="text-sm font-semibold text-black line-clamp-1">{application.title}</CardTitle>
            {/* Removed Edit Button */}
            <div className="flex items-center space-x-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 hover:bg-red-100 hover:text-red-600"
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete(application.id)
                }}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-2 overflow-auto max-h-40">
          <div className="flex items-center space-x-1 text-xs text-gray-600">
            <Building className="h-3 w-3" />
            <span className="line-clamp-1">{application.company}</span>
          </div>

          {application.location && (
            <div className="flex items-center space-x-1 text-xs text-gray-600">
              <User className="h-3 w-3" />
              <span className="line-clamp-1">{application.location}</span>
            </div>
          )}

          {application.job_type && (
            <div className="flex items-center space-x-1 text-xs text-gray-600">
              <FileText className="h-3 w-3" />
              <span className="line-clamp-1">{application.job_type}</span>
            </div>
          )}

          {application.createdAt && (
            <div className="flex items-center space-x-1 text-xs text-gray-600">
              <span className="font-medium">Date:</span>
              <span>{new Date(application.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</span>
            </div>
          )}

          {application.job_url && (
            <Button
              variant="ghost"
              size="sm"
              className="w-full h-6 text-xs hover:bg-gray-100"
              onClick={(e) => {
                e.stopPropagation()
                window.open(application.job_url, "_blank")
              }}
            >
              <ExternalLink className="h-3 w-3 mr-1" />
              Job Posting
            </Button>
          )}
        </CardContent>
      </Card>

      <EditApplicationDialog
        application={application}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        onUpdateApplication={onUpdate}
      />
    </>
  )
}
