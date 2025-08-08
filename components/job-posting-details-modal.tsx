"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Building, MapPin, Clock, DollarSign, ExternalLink, FileText, ArrowRight, X, Briefcase, Globe } from "lucide-react"

interface JobPosting {
  _id: string;
  id: string;
  site: string;
  job_url: string;
  job_url_direct: string;
  title: string;
  company: string;
  location: string;
  date_posted: string;
  job_type: string;
  is_remote: string;
  job_level: string;
  job_function: string;
  company_industry: string;
  company_url: string;
  description: string;
  time: string;
}

interface JobPostingDetailsModalProps {
  jobPosting: JobPosting | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onMoveToApplications: (job: JobPosting) => void
}

export function JobPostingDetailsModal({
  jobPosting,
  open,
  onOpenChange,
  onMoveToApplications,
}: JobPostingDetailsModalProps) {
  if (!jobPosting) return null

  const getTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case "full-time":
        return "bg-green-100 text-green-800 border-green-300"
      case "part-time":
        return "bg-blue-100 text-blue-800 border-blue-300"
      case "contract":
        return "bg-yellow-100 text-yellow-800 border-yellow-300"
      case "remote":
        return "bg-purple-100 text-purple-800 border-purple-300"
      default:
        return "bg-gray-100 text-gray-800 border-gray-300"
    }
  }

  const handleMoveToApplications = () => {
    onMoveToApplications(jobPosting)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto bg-white">
        <DialogHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
          <div className="flex-1 pr-8">
            <div className="flex justify-between items-center w-full">
              <DialogTitle className="text-xl font-bold text-black leading-tight">{jobPosting.title}</DialogTitle>
              {jobPosting.site && (
                <span
                  className={
                    `ml-4 self-center px-2 py-0.5 rounded text-xs font-semibold whitespace-nowrap ` +
                    (jobPosting.site.toLowerCase() === 'linkedin'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700')
                  }
                >
                  {jobPosting.site}
                </span>
              )}
            </div>
            {jobPosting.company && (
              <div className="flex items-center space-x-2 mt-2">
                <span className="text-lg font-semibold text-gray-800">{jobPosting.company}</span>
              </div>
            )}
          </div>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobPosting._id && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-600">_id</span>
                </div>
                <p className="text-black font-medium pl-6">{jobPosting._id}</p>
              </div>
            )}
            {jobPosting.id && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-600">ID</span>
                </div>
                <p className="text-black font-medium pl-6">{jobPosting.id}</p>
              </div>
            )}
            {jobPosting.location && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-600">Location</span>
                </div>
                <p className="text-black font-medium pl-6">{jobPosting.location}</p>
              </div>
            )}
            {(jobPosting.date_posted || jobPosting.time) && (
              <div className="space-y-3">
                <div className="flex items-center space-x-4">
                  {jobPosting.date_posted && (
                    <>
                      <span className="text-sm font-medium text-gray-600">Date Posted</span>
                      <p className="text-black font-medium">{jobPosting.date_posted}</p>
                    </>
                  )}
                  {jobPosting.time && (
                    <>
                      <span className="text-sm font-medium text-gray-600">Time</span>
                      <p className="text-black font-medium">{jobPosting.time}</p>
                    </>
                  )}
                </div>
              </div>
            )}
            {jobPosting.job_type && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-600">Job Type</span>
                </div>
                <p className="text-black font-medium pl-6">{jobPosting.job_type}</p>
              </div>
            )}
            {jobPosting.is_remote && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-600">Is Remote</span>
                </div>
                <p className="text-black font-medium pl-6">{jobPosting.is_remote}</p>
              </div>
            )}
            {jobPosting.job_level && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-600">Job Level</span>
                </div>
                <p className="text-black font-medium pl-6">{jobPosting.job_level}</p>
              </div>
            )}
            {jobPosting.job_function && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-600">Job Function</span>
                </div>
                <p className="text-black font-medium pl-6">{jobPosting.job_function}</p>
              </div>
            )}
            {jobPosting.company_industry && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-600">Company Industry</span>
                </div>
                <p className="text-black font-medium pl-6">{jobPosting.company_industry}</p>
              </div>
            )}
            {jobPosting.company_url && jobPosting.company_url.trim() !== "" && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-600">Company URL</span>
                </div>
                <div className="pl-6">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => jobPosting.company_url && window.open(jobPosting.company_url, "_blank")}
                    className="bg-white text-black border-gray-300 hover:bg-gray-50"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Open Company Website
                  </Button>
                </div>
              </div>
            )}
            {jobPosting.job_url && jobPosting.job_url.trim() !== "" && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-600">Job URL</span>
                </div>
                <div className="pl-6">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => jobPosting.job_url && window.open(jobPosting.job_url, "_blank")}
                    className="bg-white text-black border-gray-300 hover:bg-gray-50"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Open Job URL
                  </Button>
                </div>
              </div>
            )}
            {jobPosting.job_url_direct && jobPosting.job_url_direct.trim() !== "" && (
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-600">Job URL Direct</span>
                </div>
                <div className="pl-6">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => jobPosting.job_url_direct && window.open(jobPosting.job_url_direct, "_blank")}
                    className="bg-white text-black border-gray-300 hover:bg-gray-50"
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Open Direct Job URL
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Description Section */}
          {jobPosting.description && jobPosting.description.trim() !== "" && (
            <div className="space-y-3">
              <div className="flex items-center space-x-2 text-gray-600">
                <FileText className="h-4 w-4" />
                <span className="text-sm font-medium">Description</span>
              </div>
              <div className="pl-6">
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <p className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap">{jobPosting.description}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
