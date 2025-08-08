"use client";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Copy } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { resumeAnalysisPrompts } from "../prompts";

interface ApiResponse {
  status: string;
  data: Array<{
    id: string;
    section: string;
    tag: string;
    data: any;
  }>;
}

interface AnalysisResponse {
  status: string;
  data: string;
}

const steps = ["Education", "Experience", "Projects", "Skills", "Summary", "Job Description", "Analysis"];

export default function ResumeAnalyzer() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [allData, setAllData] = useState<ApiResponse["data"]>([]);
  const [selected, setSelected] = useState<{ [key: string]: any[] }>({});
  const [editedOutput, setEditedOutput] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState("");
  const [selectedPrompt, setSelectedPrompt] = useState("");
  const [customPrompt, setCustomPrompt] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/get_resume_content");
      const result: ApiResponse = await response.json();
      if (result.status === "success") {
        setAllData(result.data);
      }
    } catch (err) {
      console.error("Failed to fetch data", err);
    } finally {
      setLoading(false);
    }
  }

  async function analyzeJobDescription() {
    setAnalysisLoading(true);
    try {
      const resumeContent = editedOutput || steps.slice(0, -2).map(sec =>
        selected[sec] && selected[sec].length > 0
          ? `${sec}:\n${selected[sec].map((entry: any) => getSectionFormatter(sec)(entry)).join("\n\n")}`
          : ""
      ).filter(Boolean).join("\n\n");

      console.log("Sending request with:", {
        ResumeContent: resumeContent,
        JobDescription: jobDescription
      });

      const currentPrompt = (selectedPrompt && selectedPrompt !== "none") ? selectedPrompt : customPrompt;
      
      const response = await fetch("http://127.0.0.1:8000/analyze-job-description", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ResumeContent: resumeContent,
          JobDescription: jobDescription,
          InitialPrompt: currentPrompt
        }),
      });

      console.log("Response status:", response.status);
      const result = await response.json();
      console.log("API Response:", result);

      // Handle different possible response formats
      if (result.status === "success") {
        setAnalysisResult(result.data || result.message || result.result || JSON.stringify(result));
      } else if (result.message) {
        setAnalysisResult(result.message);
      } else if (result.data) {
        setAnalysisResult(result.data);
      } else if (typeof result === "string") {
        setAnalysisResult(result);
      } else {
        setAnalysisResult(JSON.stringify(result, null, 2));
      }
    } catch (err) {
      console.error("Failed to analyze job description", err);
      setAnalysisResult("Analysis failed. Please try again. Error: " + (err as Error).message);
    } finally {
      setAnalysisLoading(false);
    }
  }



  function handleSelect(section: string, entry: any) {
    setSelected((prev) => {
      const arr = prev[section] || [];
      const exists = arr.some((e: any) => e.id === entry.id);
      return {
        ...prev,
        [section]: exists ? arr.filter((e: any) => e.id !== entry.id) : [...arr, entry],
      };
    });
  }

  function handleBack() {
    setStep((prev) => Math.max(0, prev - 1));
  }

  function handleNext() {
    setStep((prev) => prev + 1);
  }

  function handleCopy() {
    const text = editedOutput || steps.slice(0, -2).map(sec =>
      selected[sec] && selected[sec].length > 0
        ? `${sec}:\n${selected[sec].map((entry: any) => getSectionFormatter(sec)(entry)).join("\n\n")}`
        : ""
    ).filter(Boolean).join("\n\n");
    navigator.clipboard.writeText(text);
    // You can add a toast notification here if you have a toast system
  }

  function handleStartOver() {
    setStep(0);
    setSelected({});
    setAnalysisResult("");
  }

  // Filter data for current step
  const section = steps[step];
  const sectionKey = section === "Experience" ? "experience" : section.toLowerCase();
  const sectionData = allData.filter((item) => item.section.toLowerCase() === sectionKey);

  function formatEducation(data: any) {
    return `College: ${data.college || ""}\nRelevant Coursework: ${data.coursework || ""}`;
  }
  function formatExperience(data: any) {
    return `Company: ${data.company || ""}\nRole: ${data.role || ""}\nTenure: ${data.tenure || ""}\nLocation: ${data.location || ""}\nDescription:\n${(data.bullets || []).map((b: string) => `- ${b}`).join("\n")}`;
  }
  function formatProject(data: any) {
    return `Project Name: ${data.projectName || ""}\nProject Link: ${data.link || ""}\nTools Used: ${data.tools || ""}\nDescription:\n${(data.bullets || []).map((b: string) => `- ${b}`).join("\n")}`;
  }
  function formatSkill(data: any) {
    return `${data.skills || ""}`;
  }
  function getSectionFormatter(section: string) {
    switch (section) {
      case "Education": return formatEducation;
      case "Experience": return formatExperience;
      case "Projects": return formatProject;
      case "Skills": return formatSkill;
      default: return (d: any) => JSON.stringify(d, null, 2);
    }
  }

  return (
    <div className="p-8 w-full pb-20">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Resume Analyzer</h1>
        <span className="text-muted-foreground">Step {step + 1} of {steps.length}</span>
      </div>
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-10 w-10 animate-spin text-gray-400" />
        </div>
      ) : step < steps.length - 3 ? (
        <>
          <h2 className="text-xl font-semibold mb-4">Select one or more from {section}</h2>
          <div className="space-y-4">
            {sectionData.length === 0 && <p className="text-muted-foreground">No entries found for this section.</p>}
            {sectionData.map((item, idx) => {
              const formatter = getSectionFormatter(section);
              const isSelected = (selected[section] || []).some((e: any) => e.id === item.id);
              return (
                <Card
                  key={item.id || idx}
                  className={`p-4 cursor-pointer border-2 ${isSelected ? "border-blue-500 bg-blue-50" : "border-transparent"}`}
                  onClick={() => handleSelect(section, { ...item.data, id: item.id, tag: item.tag })}
                >
                  <div className="flex justify-end items-start mb-2">
                    <div className="inline-block bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded">{item.tag}</div>
                  </div>
                  <pre className="whitespace-pre-wrap text-sm bg-transparent border-0 p-0 m-0">{formatter(item.data)}</pre>
                </Card>
              );
            })}
          </div>
          <div className="flex justify-end mt-8">
            <Button onClick={handleNext} disabled={!(selected[section] && selected[section].length > 0)}>
              Next
            </Button>
          </div>
        </>
      ) : step === steps.length - 3 ? (
        <>
          <h2 className="text-xl font-semibold mb-4">Summary of Your Selections</h2>
          <div className="flex flex-col md:flex-row gap-10 md:gap-16 w-full">
            <div className="flex-1 min-w-0 space-y-4">
              {steps.slice(0, -2).map((sec) => {
                const formatter = getSectionFormatter(sec);
                return (
                  <Card key={sec} className="p-4">
                    <div className="font-bold mb-1">{sec}</div>
                    {selected[sec] && selected[sec].length > 0 ? (
                      selected[sec].map((entry: any, i: number) => (
                        <pre key={entry.id || i} className="whitespace-pre-wrap text-sm bg-transparent border-0 p-0 m-0 mb-2">{formatter(entry)}</pre>
                      ))
                    ) : (
                      <span className="text-muted-foreground">No selection made.</span>
                    )}
                  </Card>
                );
              })}
            </div>
            <div className="flex-1 min-w-0 flex flex-col">
              <div className="flex justify-between items-center mb-2">
                <label className="font-medium">Combined Output</label>
                <Button onClick={handleCopy} variant="outline" size="sm" className="flex items-center gap-2">
                  <Copy className="h-4 w-4" />
                  Copy
                </Button>
              </div>
              <textarea
                className="w-full min-h-[300px] rounded border p-2 text-sm flex-1 resize-vertical"
                value={editedOutput || steps.slice(0, -2).map(sec =>
                  selected[sec] && selected[sec].length > 0
                    ? `${sec}:\n${selected[sec].map((entry: any) => getSectionFormatter(sec)(entry)).join("\n\n")}`
                    : ""
                ).filter(Boolean).join("\n\n")}
                onChange={(e) => setEditedOutput(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end mt-8">
            <Button onClick={handleNext}>
              Next
            </Button>
          </div>
        </>
      ) : step === steps.length - 2 ? (
        <>
          <h2 className="text-xl font-semibold mb-4">Job Description</h2>
          <div className="flex flex-col md:flex-row gap-10 md:gap-16 w-full">
            <div className="flex-1 min-w-0 flex flex-col">
              <label className="block mb-2 font-medium">Your Resume Content</label>
              <textarea
                className="w-full min-h-[600px] rounded border p-2 text-sm flex-1 resize-vertical bg-gray-50"
                readOnly
                value={editedOutput || steps.slice(0, -2).map(sec =>
                  selected[sec] && selected[sec].length > 0
                    ? `${sec}:\n${selected[sec].map((entry: any) => getSectionFormatter(sec)(entry)).join("\n\n")}`
                    : ""
                ).filter(Boolean).join("\n\n")}
              />
            </div>
            <div className="flex-1 min-w-0 flex flex-col">
              <label className="block mb-2 font-medium">Job Description</label>
              <textarea
                className="w-full min-h-[600px] rounded border p-2 text-sm flex-1 resize-vertical"
                placeholder="Paste or type the job description here..."
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end mt-8">
            <Button onClick={handleNext} disabled={!jobDescription.trim()}>
              Next
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Analysis</h2>
            <Button 
              onClick={analyzeJobDescription} 
              disabled={analysisLoading || !jobDescription.trim() || ((!selectedPrompt || selectedPrompt === "none") && !customPrompt.trim())}
              size="sm"
            >
              {analysisLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                "Analyze"
              )}
            </Button>
          </div>
          <div className="flex flex-col lg:flex-row gap-6 w-full">
            <div className="lg:w-1/2 flex flex-col gap-6">
              <div className="flex flex-col">
                <label className="block mb-2 font-medium">Your Resume Content</label>
                <textarea
                  className="w-full min-h-[300px] rounded border p-2 text-sm flex-1 resize-vertical"
                  value={editedOutput || steps.slice(0, -2).map(sec =>
                    selected[sec] && selected[sec].length > 0
                      ? `${sec}:\n${selected[sec].map((entry: any) => getSectionFormatter(sec)(entry)).join("\n\n")}`
                      : ""
                  ).filter(Boolean).join("\n\n")}
                  onChange={(e) => setEditedOutput(e.target.value)}
                  placeholder="Your resume content will appear here..."
                />
              </div>
              <div className="flex flex-col">
                <label className="block mb-2 font-medium">Job Description</label>
                <textarea
                  className="w-full min-h-[300px] rounded border p-2 text-sm flex-1 resize-vertical"
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste or type the job description here..."
                />
              </div>
            </div>
            <div className="lg:w-1/2 flex flex-col">
              <div className="mb-4">
                <label className="block mb-2 font-medium">Input Prompt</label>
                <div className="space-y-3">
                  <Select value={selectedPrompt} onValueChange={setSelectedPrompt}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a predefined prompt or add your own" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {resumeAnalysisPrompts.map((prompt, index) => (
                        <SelectItem key={index} value={prompt}>
                          {prompt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Textarea
                    placeholder="Or type your own custom prompt..."
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    className="min-h-[60px] resize-none"
                    style={{
                      height: 'auto',
                      minHeight: '60px',
                      maxHeight: '200px',
                      overflowY: customPrompt.length > 200 ? 'auto' : 'hidden'
                    }}
                    onInput={(e) => {
                      const target = e.target as HTMLTextAreaElement;
                      target.style.height = 'auto';
                      target.style.height = Math.min(target.scrollHeight, 200) + 'px';
                    }}
                  />
                </div>
              </div>
              <label className="block mb-2 font-medium">Analysis Result</label>
              {analysisLoading ? (
                <div className="w-full min-h-[500px] rounded border p-4 flex items-center justify-center bg-gray-50">
                  <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                    <p className="text-sm text-gray-600">Analyzing your resume against the job description...</p>
                  </div>
                </div>
              ) : (
                <textarea
                  className="w-full min-h-[500px] rounded border p-2 text-sm flex-1 resize-vertical"
                  readOnly
                  value={analysisResult}
                  placeholder="Click 'Analyze' button to start analysis..."
                />
              )}
            </div>
          </div>
        </>
      )}
      <div className="fixed bottom-0 left-64 right-0 bg-white border-t p-4 flex justify-between items-center">
        <div className="flex gap-2">
          <Button onClick={handleBack} variant="outline" disabled={step === 0}>
            Back
          </Button>
          <Button onClick={handleStartOver} variant="outline">
            Start Over
          </Button>
        </div>
        <div className="text-sm text-muted-foreground">
          Step {step + 1} of {steps.length}
        </div>
      </div>
    </div>
  );
}