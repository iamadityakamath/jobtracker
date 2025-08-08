"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { JobApplication } from "@/components/job-application-list"

interface EditApplicationDialogProps {
  application: JobApplication
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpdateApplication: (application: JobApplication) => void
}

// Predefined roles for the dropdown
const predefinedRoles = [
  "Frontend Development",
  "Backend Development",
  "Full Stack Development",
  "Mobile Development",
  "DevOps Engineering",
  "Data Science",
  "Machine Learning",
  "Product Management",
  "UI/UX Design",
  "Quality Assurance",
  "Project Management",
  "Business Analysis",
  "Sales",
  "Marketing",
  "Customer Support",
  "Human Resources",
  "Finance",
  "Legal",
  "Operations",
  "Research",
]

export function EditApplicationDialog({
  application,
  open,
  onOpenChange,
  onUpdateApplication,
}: EditApplicationDialogProps) {
  const [formData, setFormData] = useState({
    companyName: "",
    jobPosition: "",
    role: "",
    applicationLink: "",
    jobDescription: "",
    notes: "",
    status: "to-apply" as JobApplication["status"],
  })

  useEffect(() => {
    if (application) {
      setFormData({
        companyName: application.companyName,
        jobPosition: application.jobPosition,
        role: application.role,
        applicationLink: application.applicationLink,
        jobDescription: application.jobDescription,
        notes: application.notes,
        status: application.status,
      })
    }
  }, [application])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onUpdateApplication({
      ...application,
      ...formData,
    })
    onOpenChange(false)
  }

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-white">
        <DialogHeader>
          <DialogTitle className="text-black">Edit Job Application</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="companyName" className="text-black">
                Company Name *
              </Label>
              <Input
                id="companyName"
                value={formData.companyName}
                onChange={(e) => handleChange("companyName", e.target.value)}
                required
                className="border-gray-300"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="jobPosition" className="text-black">
                Job Position *
              </Label>
              <Input
                id="jobPosition"
                value={formData.jobPosition}
                onChange={(e) => handleChange("jobPosition", e.target.value)}
                required
                className="border-gray-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="role" className="text-black">
                Role *
              </Label>
              <Select value={formData.role} onValueChange={(value) => handleChange("role", value)} required>
                <SelectTrigger className="border-gray-300">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent className="bg-white max-h-60">
                  {predefinedRoles.map((role) => (
                    <SelectItem key={role} value={role}>
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status" className="text-black">
                Status
              </Label>
              <Select value={formData.status} onValueChange={(value) => handleChange("status", value)}>
                <SelectTrigger className="border-gray-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="to-apply">To Apply</SelectItem>
                  <SelectItem value="applied">Applied</SelectItem>
                  <SelectItem value="interview">Interview</SelectItem>
                  <SelectItem value="offer">Offer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="applicationLink" className="text-black">
              Application Link
            </Label>
            <Input
              id="applicationLink"
              type="url"
              value={formData.applicationLink}
              onChange={(e) => handleChange("applicationLink", e.target.value)}
              placeholder="https://..."
              className="border-gray-300"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="jobDescription" className="text-black">
              Job Description
            </Label>
            <Textarea
              id="jobDescription"
              value={formData.jobDescription}
              onChange={(e) => handleChange("jobDescription", e.target.value)}
              rows={3}
              className="border-gray-300"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="text-black">
              Notes
            </Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              rows={2}
              className="border-gray-300"
            />
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="bg-white text-black border-gray-300 hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button type="submit" className="bg-black text-white hover:bg-gray-800">
              Update Application
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
