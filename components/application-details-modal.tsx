"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { JobApplication } from "@/components/job-application-list"
import { Building, User, ExternalLink, FileText, StickyNote, Calendar, Edit, X } from "lucide-react"

interface ApplicationDetailsModalProps {
  application: JobApplication | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit: (application: JobApplication) => void
}

export function ApplicationDetailsModal({ application, open, onOpenChange, onEdit }: ApplicationDetailsModalProps) {
  if (!application) return null

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const getStatusColor = (status: JobApplication["status"]) => {
    switch (status) {
      case "to-apply":
        return "bg-gray-100 text-gray-800 border-gray-300"
      case "applied":
        return "bg-blue-100 text-blue-800 border-blue-300"
      case "interview":
        return "bg-yellow-100 text-yellow-800 border-yellow-300"
      case "offer":
        return "bg-green-100 text-green-800 border-green-300"
      default:
        return "bg-gray-100 text-gray-800 border-gray-300"
    }
  }

  const getStatusLabel = (status: JobApplication["status"]) => {
    switch (status) {
      case "to-apply":
        return "To Apply"
      case "applied":
        return "Applied"
      case "interview":
        return "Interview"
      case "offer":
        return "Offer"
      default:
        return status
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto bg-white">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <DialogTitle className="text-xl font-bold text-black pr-8">{application.jobPosition}</DialogTitle>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(application)}
              className="bg-black text-white border-black hover:bg-gray-800"
            >
              <Edit className="h-4 w-4 mr-1" />
              Edit
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="hover:bg-gray-100">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Company and Status Section */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Building className="h-5 w-5 text-gray-600" />
              <span className="text-lg font-semibold text-black">{application.companyName}</span>
            </div>
            <Badge className={`${getStatusColor(application.status)} border`}>
              {getStatusLabel(application.status)}
            </Badge>
          </div>

          <Separator />

          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-gray-600">
                <User className="h-4 w-4" />
                <span className="text-sm font-medium">Role</span>
              </div>
              <p className="text-black font-medium pl-6">{application.role}</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-gray-600">
                <Calendar className="h-4 w-4" />
                <span className="text-sm font-medium">Date Added</span>
              </div>
              <p className="text-black font-medium pl-6">{formatDate(application.createdAt)}</p>
            </div>
          </div>

          {/* Application Link */}
          {application.applicationLink && (
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-gray-600">
                <ExternalLink className="h-4 w-4" />
                <span className="text-sm font-medium">Application Link</span>
              </div>
              <div className="pl-6">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(application.applicationLink, "_blank")}
                  className="bg-white text-black border-gray-300 hover:bg-gray-50"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open Application
                </Button>
              </div>
            </div>
          )}

          <Separator />

          {/* Job Description */}
          {application.jobDescription && (
            <div className="space-y-3">
              <div className="flex items-center space-x-2 text-gray-600">
                <FileText className="h-4 w-4" />
                <span className="text-sm font-medium">Job Description</span>
              </div>
              <div className="pl-6">
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">
                    {application.jobDescription}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          {application.notes && (
            <div className="space-y-3">
              <div className="flex items-center space-x-2 text-gray-600">
                <StickyNote className="h-4 w-4" />
                <span className="text-sm font-medium">Notes</span>
              </div>
              <div className="pl-6">
                <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                  <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">{application.notes}</p>
                </div>
              </div>
            </div>
          )}

          {/* Empty states */}
          {!application.jobDescription && !application.notes && (
            <div className="text-center py-8">
              <div className="text-gray-400 mb-2">
                <FileText className="h-8 w-8 mx-auto" />
              </div>
              <p className="text-gray-500 text-sm">No additional details available</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(application)}
                className="mt-3 bg-black text-white border-black hover:bg-gray-800"
              >
                Add Details
              </Button>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end space-x-2 pt-6 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="bg-white text-black border-gray-300 hover:bg-gray-50"
          >
            Close
          </Button>
          {application.applicationLink && (
            <Button
              onClick={() => window.open(application.applicationLink, "_blank")}
              className="bg-black text-white hover:bg-gray-800"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Apply Now
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
