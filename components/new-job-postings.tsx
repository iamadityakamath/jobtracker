"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { JobPostingDetailsModal } from "@/components/job-posting-details-modal"
import { ExternalLink, MapPin, Clock, ArrowRight, Trash2, RefreshCw } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface JobPosting {
  id: string
  _id: string
  title: string
  company: string
  location: string
  job_type: string
  date_posted: string
  job_url: string
  job_url_direct: string
  company_url: string
  site: string
  is_remote: string
  job_level: string
  job_function: string
  company_industry: string
  description: string
  time: string
}

export function NewJobPostings() {
  const [jobPostings, setJobPostings] = useState<JobPosting[]>([])
  const [selectedJobPosting, setSelectedJobPosting] = useState<JobPosting | null>(null)
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [loadingDescription, setLoadingDescription] = useState(false)
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch("http://127.0.0.1:8000/get_job_data")
        if (!res.ok) throw new Error("Failed to fetch job data")
        const data = await res.json()
        if (data.status !== "success" || !Array.isArray(data.data)) {
          throw new Error("Invalid API response")
        }
        // Map API data to JobPosting interface
        const mappedJobs: JobPosting[] = data.data.map((job: any) => ({
          id: job.id || Math.random().toString(),
          _id: job._id || "",
          title: job.title || "",
          company: job.company || "",
          location: job.location || "",
          job_type: job.job_type || "",
          date_posted: job.date_posted || "",
          job_url: job.job_url || "",
          job_url_direct: job.job_url_direct || "",
          company_url: job.company_url || "",
          site: job.site || "",
          is_remote: typeof job.is_remote === 'boolean' ? (job.is_remote ? 'Yes' : 'No') : (job.is_remote || ""),
          job_level: job.job_level || "",
          job_function: job.job_function || "",
          company_industry: job.company_industry || "",
          description: job.description || "",
          time: job.time || "",
        }))
        setJobPostings(mappedJobs)
      } catch (err: any) {
        setError(err.message || "Unknown error")
      } finally {
        setLoading(false)
      }
    }
    fetchJobs()
  }, [])

  const handleMoveToApplications = async (job: JobPosting) => {
    // Remove from UI immediately
    setJobPostings((prev) => prev.filter((j) => j._id !== job._id));
    setSyncing(true);
    try {
      await fetch("http://127.0.0.1:8000/move_job_from_new_posting", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: job.id, _id: job._id, column: "To_Apply" }),
      });
    } finally {
      setSyncing(false);
    }
  }

  const handleViewJobDetails = async (job: JobPosting) => {
    setIsDetailsModalOpen(true);
    setLoadingDescription(true);
    setSelectedJobPosting({ ...job, description: "Loading..." });
    try {
      const response = await fetch("http://127.0.0.1:8000/get_description_data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: job._id }),
      });
      const data = await response.json();
      const description = data && data.data && typeof data.data.description === 'string'
        ? data.data.description
        : "No description available.";
      setSelectedJobPosting((prev) => prev ? { ...prev, description } : null);
    } catch (e) {
      setSelectedJobPosting((prev) => prev ? { ...prev, description: "Failed to load description." } : null);
    } finally {
      setLoadingDescription(false);
    }
  }

  return (
    <div className="h-full flex flex-col">
      <div className="border-b border-gray-200 p-6 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <h2 className="text-2xl font-bold text-black">New Job Postings</h2>
          <span className="inline-block bg-gray-200 text-xs text-gray-700 font-semibold px-2 py-0.5 rounded">
            {jobPostings.length}
          </span>
        </div>
        <p className="text-gray-600 mt-1">Discover new opportunities that match your profile</p>
        <div className="flex items-center space-x-2">
          {syncing && (
            <span className="flex items-center text-xs text-blue-600 font-semibold animate-pulse">
              <RefreshCw className="animate-spin h-4 w-4 mr-1" /> Syncing changes...
            </span>
          )}
          <button
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 text-sm font-semibold"
            onClick={async () => {
              setJobPostings([]);
              try {
                await fetch("http://127.0.0.1:8000/delete_bulk_data", {
                  method: "POST",
                });
              } catch (err) {
                // Optionally show error
              }
            }}
          >
            Delete All Data
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-6">
        {loading ? (
          <div className="text-center text-gray-500">Loading jobs...</div>
        ) : error ? (
          <div className="text-center text-red-500">{error}</div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
            {jobPostings.map((job, idx) => (
              <Card
                key={`${job._id}-${job.id}-${idx}`}
                className="border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer relative"
                onClick={() => handleViewJobDetails(job)}
              >
                <CardHeader className="pb-2">
                  <div className="w-full">
                    <div className="flex justify-between items-start w-full">
                      <CardTitle className="text-sm font-bold text-black hover:text-gray-700 transition-colors">
                        {job.title}
                      </CardTitle>
                      <div className="flex flex-col items-end">
                        {job.date_posted && (
                          <span className="text-[10px] text-gray-500 font-medium">{job.date_posted}</span>
                        )}
                        {job.site && (
                          <span
                            className={
                              `mt-1 px-2 py-0.5 rounded text-xs font-semibold whitespace-nowrap ` +
                              (job.site.toLowerCase() === 'linkedin'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-200 text-gray-700')
                            }
                          >
                            {job.site}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-gray-600 font-medium mt-1 text-xs">{job.company}</div>
                    <div className="flex items-center text-gray-500 mt-1 text-xs">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span>{job.location}</span>
                    </div>
                    {job.job_type && (
                      <div className="mt-1">
                        <Badge variant="outline" className="bg-gray-100 text-black border-gray-300 text-[10px] px-2 py-0.5">
                          {job.job_type}
                        </Badge>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-1">
                  <div className="flex justify-between items-end">
                    <div className="flex space-x-1">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7 p-0 bg-black text-white border-black hover:bg-gray-800 flex items-center justify-center"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleMoveToApplications(job)
                        }}
                        title="Add to Applications"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7 p-0 bg-white text-black border-gray-300 hover:bg-gray-50 flex items-center justify-center"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (job.job_url && job.job_url.trim() !== "") {
                            window.open(job.job_url, "_blank");
                          }
                        }}
                        title="Apply Now"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                    <button
                      className="p-0.5 rounded hover:bg-red-100 h-7 w-7 flex items-center justify-center"
                      title="Delete Job"
                      onClick={async (e) => {
                        e.stopPropagation();
                        setJobPostings((prev) => prev.filter((j) => j._id !== job._id));
                        try {
                          await fetch("http://127.0.0.1:8000/delete_data", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ _id: job._id, id: job.id }),
                          });
                        } catch (err) {
                          // Optionally show error or restore job
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
      <JobPostingDetailsModal
        jobPosting={selectedJobPosting ? { ...selectedJobPosting, description: loadingDescription ? "Loading..." : selectedJobPosting.description } : null}
        open={isDetailsModalOpen}
        onOpenChange={setIsDetailsModalOpen}
        onMoveToApplications={handleMoveToApplications}
      />
    </div>
  )
}
