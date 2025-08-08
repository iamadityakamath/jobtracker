"use client"

import type React from "react"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import type { JobApplication } from "@/components/job-application-list"
import { ApplicationCard } from "@/components/application-card"
import { ApplicationDetailsModal } from "@/components/application-details-modal"

// Add fetch function
async function fetchJobDescription(_id: string): Promise<string> {
  const response = await fetch("http://127.0.0.1:8000/get_description_data", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ _id }),
  });
  const data = await response.json();
  return data.data.description;
}

interface KanbanBoardProps {
  applications: JobApplication[]
  onUpdateApplication: (application: JobApplication) => void
  onDeleteApplication: (id: string) => void
}

const columns = [
  { id: "to-apply", title: "To Apply", color: "bg-gray-100" },
  { id: "applied", title: "Applied", color: "bg-blue-50" },
  { id: "interview", title: "Interview", color: "bg-yellow-50" },
  { id: "offer", title: "Offer", color: "bg-green-50" },
] as const

export function KanbanBoard({ applications, onUpdateApplication, onDeleteApplication }: KanbanBoardProps) {
  const [draggedItem, setDraggedItem] = useState<JobApplication | null>(null)
  const [selectedApplication, setSelectedApplication] = useState<JobApplication | null>(null)
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)
  const [loadingDescription, setLoadingDescription] = useState(false)

  const handleDragStart = (e: React.DragEvent, application: JobApplication) => {
    setDraggedItem(application)
    e.dataTransfer.effectAllowed = "move"
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
  }

  const handleDrop = async (e: React.DragEvent, status: JobApplication["status"]) => {
    e.preventDefault()
    if (draggedItem && draggedItem.status !== status) {
      // Map status to column name for API (capitalize first letter)
      const statusToColumn: Record<JobApplication["status"], string> = {
        "to-apply": "To_Apply",
        "applied": "Applied",
        "interview": "Interview",
        "offer": "Offer",
      }
      const columnName = statusToColumn[status] || status
      // Send API request
      if (draggedItem._id && draggedItem.id) {
        fetch("http://127.0.0.1:8000/move_job_from_new_posting", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            _id: draggedItem._id,
            id: draggedItem.id,
            column: columnName,
          }),
        })
      }
      onUpdateApplication({ ...draggedItem, status })
    }
    setDraggedItem(null)
  }

  const getApplicationsByStatus = (status: JobApplication["status"]) => {
    return applications.filter((app) => app.status === status)
  }

  const handleViewDetails = async (application: JobApplication) => {
    setLoadingDescription(true);
    setIsDetailsModalOpen(true);
    // Set initial data without description
    setSelectedApplication({ ...application, jobDescription: "" });
    try {
      const description = await fetchJobDescription(application.id);
      setSelectedApplication((prev) => prev ? { ...prev, jobDescription: description } : null);
    } catch (e) {
      setSelectedApplication((prev) => prev ? { ...prev, jobDescription: "Failed to load description." } : null);
    } finally {
      setLoadingDescription(false);
    }
  }

  const handleEditFromModal = (application: JobApplication) => {
    setIsDetailsModalOpen(false)
    // You could add edit functionality here or pass it through props
    console.log("Edit application:", application)
  }

  return (
    <div className="h-full p-6 overflow-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 h-full">
        {columns.map((column) => (
          <div
            key={column.id}
            className={`${column.color} rounded-lg p-4 flex flex-col h-[70vh]`}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, column.id)}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-black">{column.title}</h3>
              <Badge variant="outline" className="bg-white text-black border-gray-300">
                {getApplicationsByStatus(column.id).length}
              </Badge>
            </div>

            <div className="flex-1 space-y-3 overflow-auto">
              {getApplicationsByStatus(column.id).map((application) => (
                <ApplicationCard
                  key={application.id}
                  application={application}
                  onDragStart={handleDragStart}
                  onUpdate={onUpdateApplication}
                  onDelete={onDeleteApplication}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <ApplicationDetailsModal
        application={selectedApplication ? { ...selectedApplication, jobDescription: loadingDescription ? "Loading..." : selectedApplication.jobDescription } : null}
        open={isDetailsModalOpen}
        onOpenChange={setIsDetailsModalOpen}
        onEdit={handleEditFromModal}
      />
    </div>
  )
}
