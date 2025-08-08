"use client";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, RefreshCw } from "lucide-react";
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { useToast } from "@/components/ui/use-toast";

interface Experience {
  id?: string;
  company: string;
  role: string;
  tenure: string;
  location: string;
  tag: string;
  bullets: string[];
}

interface Education {
  id?: string;
  college: string;
  coursework: string;
  tag: string;
  section: string;
}

interface Project {
  id?: string;
  projectName: string;
  tools: string;
  link: string;
  tag: string;
  bullets: string[];
}

interface Skill {
  id?: string;
  skills: string;
  tag: string;
}

interface ApiResponse {
  status: string;
  data: Array<{
    id: string;
    section: string;
    tag: string;
    data: string | {
      company?: string;
      role?: string;
      tenure?: string;
      location?: string;
      bullets?: string[];
      [key: string]: any;
    };
  }>;
}

export default function ResumeContentManager() {
  const [tab, setTab] = useState("experience");
  const [open, setOpen] = useState(false);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [form, setForm] = useState({
    company: "",
    role: "",
    tenure: "",
    location: "",
    tag: "",
    description: ""
  });
  const [loading, setLoading] = useState(false);
  const [allResumeContent, setAllResumeContent] = useState<ApiResponse["data"]>([]);
  const [educations, setEducations] = useState<Education[]>([]);
  const [eduForm, setEduForm] = useState({
    college: "",
    coursework: "",
    tag: ""
  });
  const [openEdu, setOpenEdu] = useState(false);
  const [savingEdu, setSavingEdu] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [projForm, setProjForm] = useState({
    projectName: "",
    tools: "",
    link: "",
    tag: "",
    description: ""
  });
  const [openProj, setOpenProj] = useState(false);
  const [savingProj, setSavingProj] = useState(false);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [skillForm, setSkillForm] = useState({
    skills: "",
    tag: ""
  });
  const [openSkill, setOpenSkill] = useState(false);
  const [savingSkill, setSavingSkill] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchResumeContent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run on mount

  async function fetchResumeContent() {
    setLoading(true);
    try {
      const response = await fetch("http://127.0.0.1:8000/get_resume_content");
      const result: ApiResponse = await response.json();
      if (result.status === "success") {
        setAllResumeContent(result.data);
        // Set initial experiences for the default tab
        if (tab === "experience") {
          const filteredData = result.data.filter((item) => item.section.toLowerCase() === "experience");
          const validExperiences = filteredData
            .filter((item) => typeof item.data === "object" && item.data.company)
            .map((item) => ({
              id: (item as any).id,
              ...item.data as any,
              tag: item.tag
            }));
          setExperiences(validExperiences);
        }
      }
    } catch (err) {
      console.error("Failed to fetch data", err);
    } finally {
      setLoading(false);
    }
  }

  // When tab changes, filter from allResumeContent instead of refetching
  useEffect(() => {
    if (tab === "experience") {
      const filteredData = allResumeContent.filter((item) => item.section.toLowerCase() === "experience");
      const validExperiences = filteredData
        .filter((item) => typeof item.data === "object" && item.data.company)
        .map((item) => ({
          id: (item as any).id,
          ...item.data as any,
          tag: item.tag
        }));
      setExperiences(validExperiences);
    } else if (tab === "education") {
      const filteredData = allResumeContent.filter((item) => item.section.toLowerCase() === "education");
      const validEducations = filteredData
        .filter((item) => typeof item.data === "object" && item.data.college)
        .map((item) => ({
          id: (item as any).id,
          ...item.data as any,
          tag: item.tag,
          section: item.section
        }));
      setEducations(validEducations);
    } else if (tab === "projects") {
      const filteredData = allResumeContent.filter((item) => item.section.toLowerCase() === "projects");
      const validProjects = filteredData
        .filter((item) => typeof item.data === "object" && item.data.projectName)
        .map((item) => ({
          id: (item as any).id,
          ...item.data as any,
          tag: item.tag
        }));
      setProjects(validProjects);
    } else if (tab === "skills") {
      const filteredData = allResumeContent.filter((item) => item.section.toLowerCase() === "skills");
      const validSkills = filteredData
        .filter((item) => typeof item.data === "object" && item.data.skills)
        .map((item) => ({
          id: (item as any).id,
          ...item.data as any,
          tag: item.tag
        }));
      setSkills(validSkills);
    }
    // Add similar logic for other tabs if needed
  }, [tab, allResumeContent]);

  function capitalize(str: string) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleAddExperience(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.company || !form.role || !form.tenure || !form.location || !form.description || !form.tag) return;

    // Prepare data for API
    const payload = {
      section: capitalize(tab),
      tag: form.tag,
      data: {
        company: form.company,
        role: form.role,
        tenure: form.tenure,
        location: form.location,
        bullets: form.description.split("\n").filter(Boolean)
      }
    };

    try {
      await fetch("http://127.0.0.1:8000/add_resume_content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      // Instead of refetching, optimistically update allResumeContent
      setAllResumeContent((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          section: capitalize(tab),
          tag: form.tag,
          data: payload.data
        }
      ]);
    } catch (err) {
      console.error("Failed to send data", err);
    }

    setForm({ company: "", role: "", tenure: "", location: "", tag: "", description: "" });
    setOpen(false);
  }

  function handleEduInputChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setEduForm({ ...eduForm, [e.target.name]: e.target.value });
  }

  async function handleAddEducation(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!eduForm.college || !eduForm.coursework || !eduForm.tag) return;
    setSavingEdu(true);
    const payload = {
      section: "Education",
      tag: eduForm.tag,
      data: {
        college: eduForm.college,
        coursework: eduForm.coursework,
        section: "Education"
      }
    };
    try {
      await fetch("http://127.0.0.1:8000/add_resume_content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      setAllResumeContent((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          section: "Education",
          tag: eduForm.tag,
          data: payload.data
        }
      ]);
    } catch (err) {
      console.error("Failed to send education data", err);
    } finally {
      setSavingEdu(false);
    }
    setEduForm({ college: "", coursework: "", tag: "" });
    setOpenEdu(false);
  }

  function handleProjInputChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setProjForm({ ...projForm, [e.target.name]: e.target.value });
  }

  async function handleAddProject(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!projForm.projectName || !projForm.tools || !projForm.link || !projForm.tag || !projForm.description) return;
    setSavingProj(true);
    const payload = {
      section: "Projects",
      tag: projForm.tag,
      data: {
        projectName: projForm.projectName,
        tools: projForm.tools,
        link: projForm.link,
        bullets: projForm.description.split("\n").filter(Boolean)
      }
    };
    try {
      await fetch("http://127.0.0.1:8000/add_resume_content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      setAllResumeContent((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          section: "Projects",
          tag: projForm.tag,
          data: payload.data
        }
      ]);
    } catch (err) {
      console.error("Failed to send project data", err);
    } finally {
      setSavingProj(false);
    }
    setProjForm({ projectName: "", tools: "", link: "", tag: "", description: "" });
    setOpenProj(false);
  }

  function handleSkillInputChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setSkillForm({ ...skillForm, [e.target.name]: e.target.value });
  }

  async function handleAddSkill(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!skillForm.skills || !skillForm.tag) return;
    setSavingSkill(true);
    const payload = {
      section: "Skills",
      tag: skillForm.tag,
      data: {
        skills: skillForm.skills
      }
    };
    try {
      await fetch("http://127.0.0.1:8000/add_resume_content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      setAllResumeContent((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          section: "Skills",
          tag: skillForm.tag,
          data: payload.data
        }
      ]);
    } catch (err) {
      console.error("Failed to send skill data", err);
    } finally {
      setSavingSkill(false);
    }
    setSkillForm({ skills: "", tag: "" });
    setOpenSkill(false);
  }

  async function handleDelete(id: string) {
    setDeleting(true);
    try {
      await fetch("http://127.0.0.1:8000/delete_resume_content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });
      setAllResumeContent((prev) => prev.filter((item: any) => (item as any).id !== id));
    } catch (err) {
      console.error("Failed to delete entry", err);
    } finally {
      setDeleting(false);
      setDeleteId(null);
    }
  }

  async function handleSync() {
    setSyncing(true);
    await fetchResumeContent();
    setSyncing(false);
  }

  function handleCopy(text: string) {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied!", description: "Content copied to clipboard." });
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-4xl font-bold">Resume Content Manager</h1>
        <Button onClick={handleSync} variant="outline" className="flex items-center gap-2" disabled={syncing || loading}>
          {syncing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Sync
        </Button>
      </div>
      <p className="text-muted-foreground mb-6">Organize and manage different versions of your resume sections</p>
      <Tabs value={tab} onValueChange={setTab} className="mb-6">
        <TabsList className="grid grid-cols-4 w-full max-w-xl">
          <TabsTrigger value="experience">Experience</TabsTrigger>
          <TabsTrigger value="education">Education</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="skills">Skills</TabsTrigger>
        </TabsList>
      </Tabs>
      {tab === "experience" && (
        <section>
          <h2 className="text-2xl font-bold mb-4">Work Experience</h2>
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="h-10 w-10 animate-spin text-gray-400" />
            </div>
          ) : experiences.length === 0 ? (
            <p className="text-muted-foreground">No experience entries found.</p>
          ) : (
            experiences.map((exp, idx) => (
              <Card className="p-6 mb-4" key={idx}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="text-base font-semibold"><span className="font-bold">Company Name:</span> {exp.company}</div>
                    <div className="italic text-muted-foreground"><span className="font-bold not-italic text-black">Role:</span> {exp.role}</div>
                  </div>
                  <div className="text-right">
                    <div className="inline-block bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded mb-1">{exp.tag}</div>
                    <div className="text-sm text-muted-foreground"><span className="font-bold text-black">Tenure:</span> {exp.tenure}</div>
                    <div className="text-sm text-muted-foreground"><span className="font-bold text-black">Location:</span> {exp.location}</div>
                  </div>
                </div>
                <div className="mb-2">
                  <span className="font-bold">Description:</span>
                  <ul className="list-disc pl-5 mb-0">
                    {exp.bullets.map((b: string, i: number) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleCopy(
                    `Company Name: ${exp.company}\nRole: ${exp.role}\nTenure: ${exp.tenure}\nLocation: ${exp.location}\nTag: ${exp.tag}\nDescription:\n${exp.bullets.map(b => `- ${b}`).join("\n")}`
                  )}>Copy</Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => setDeleteId(exp.id!)}>Delete</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure you want to delete this entry?</AlertDialogTitle>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
                        <AlertDialogAction disabled={deleting} onClick={() => handleDelete(exp.id!)}>
                          {deleting && deleteId === exp.id ? <Loader2 className="h-4 w-4 animate-spin mr-2 inline" /> : null}
                          Yes, Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </Card>
            ))
          )}
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="mt-2" variant="default">+ Add Experience</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Experience</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddExperience} className="space-y-4">
                <div>
                  <label className="block mb-1 font-medium">Company Name</label>
                  <Input name="company" value={form.company} onChange={handleInputChange} required />
                </div>
                <div>
                  <label className="block mb-1 font-medium">Role</label>
                  <Input name="role" value={form.role} onChange={handleInputChange} required />
                </div>
                <div>
                  <label className="block mb-1 font-medium">Tenure</label>
                  <Input name="tenure" value={form.tenure} onChange={handleInputChange} required />
                </div>
                <div>
                  <label className="block mb-1 font-medium">Location</label>
                  <Input name="location" value={form.location} onChange={handleInputChange} required />
                </div>
                <div>
                  <label className="block mb-1 font-medium">Tag</label>
                  <Input name="tag" value={form.tag} onChange={handleInputChange} required placeholder="e.g. AI/ML, Backend, Internship" />
                </div>
                <div>
                  <label className="block mb-1 font-medium">Description <span className="text-xs text-muted-foreground">(one bullet per line)</span></label>
                  <Textarea name="description" value={form.description} onChange={handleInputChange} required placeholder="Enter each bullet point on a new line" />
                </div>
                <DialogFooter>
                  <Button type="submit">Add</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </section>
      )}
      {tab === "education" && (
        <section>
          <h2 className="text-2xl font-bold mb-4">Education</h2>
          {educations.length === 0 ? (
            <p className="text-muted-foreground">No education entries found.</p>
          ) : (
            educations.map((edu, idx) => (
              <Card className="p-6 mb-4" key={idx}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="text-base font-semibold"><span className="font-bold">College:</span> {edu.college}</div>
                    <div className="italic text-muted-foreground"><span className="font-bold not-italic text-black">Section:</span> {edu.section}</div>
                  </div>
                  <div className="text-right">
                    <div className="inline-block bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded mb-1">{edu.tag}</div>
                  </div>
                </div>
                <div className="mb-2">
                  <span className="font-bold">Relevant Coursework:</span> {edu.coursework}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleCopy(
                    `College: ${edu.college}\nSection: ${edu.section}\nTag: ${edu.tag}\nRelevant Coursework: ${edu.coursework}`
                  )}>Copy</Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => setDeleteId(edu.id!)}>Delete</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure you want to delete this entry?</AlertDialogTitle>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
                        <AlertDialogAction disabled={deleting} onClick={() => handleDelete(edu.id!)}>
                          {deleting && deleteId === edu.id ? <Loader2 className="h-4 w-4 animate-spin mr-2 inline" /> : null}
                          Yes, Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </Card>
            ))
          )}
          <Dialog open={openEdu} onOpenChange={setOpenEdu}>
            <DialogTrigger asChild>
              <Button className="mt-2" variant="default">+ Add Education</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Education</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddEducation} className="space-y-4">
                <div>
                  <label className="block mb-1 font-medium">College</label>
                  <Input name="college" value={eduForm.college} onChange={handleEduInputChange} required disabled={savingEdu} />
                </div>
                <div>
                  <label className="block mb-1 font-medium">Relevant Coursework</label>
                  <Input name="coursework" value={eduForm.coursework} onChange={handleEduInputChange} required disabled={savingEdu} />
                </div>
                <div>
                  <label className="block mb-1 font-medium">Tag</label>
                  <Input name="tag" value={eduForm.tag} onChange={handleEduInputChange} required placeholder="e.g. Computer Science, Engineering" disabled={savingEdu} />
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={savingEdu}>
                    {savingEdu ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Add
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </section>
      )}
      {tab === "projects" && (
        <section>
          <h2 className="text-2xl font-bold mb-4">Projects</h2>
          {projects.length === 0 ? (
            <p className="text-muted-foreground">No project entries found.</p>
          ) : (
            projects.map((proj, idx) => (
              <Card className="p-6 mb-4" key={idx}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="text-base font-semibold"><span className="font-bold">Project Name:</span> {proj.projectName}</div>
                    <div className="italic text-muted-foreground"><span className="font-bold not-italic text-black">Tools Used:</span> {proj.tools}</div>
                  </div>
                  <div className="text-right">
                    <div className="inline-block bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded mb-1">{proj.tag}</div>
                    <a
                      href={proj.link.startsWith('http://') || proj.link.startsWith('https://') ? proj.link : `https://${proj.link}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-blue-600 underline text-xs mt-1"
                    >
                      <span className="font-bold">Project Link:</span> {proj.link}
                    </a>
                  </div>
                </div>
                <div className="mb-2">
                  <span className="font-bold">Description:</span>
                  <ul className="list-disc pl-5 mb-0">
                    {proj.bullets.map((b: string, i: number) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleCopy(
                    `Project Name: ${proj.projectName}\nTools Used: ${proj.tools}\nProject Link: ${proj.link}\nTag: ${proj.tag}\nDescription:\n${proj.bullets.map(b => `- ${b}`).join("\n")}`
                  )}>Copy</Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => setDeleteId(proj.id!)}>Delete</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure you want to delete this entry?</AlertDialogTitle>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
                        <AlertDialogAction disabled={deleting} onClick={() => handleDelete(proj.id!)}>
                          {deleting && deleteId === proj.id ? <Loader2 className="h-4 w-4 animate-spin mr-2 inline" /> : null}
                          Yes, Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </Card>
            ))
          )}
          <Dialog open={openProj} onOpenChange={setOpenProj}>
            <DialogTrigger asChild>
              <Button className="mt-2" variant="default">+ Add Project</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Project</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddProject} className="space-y-4">
                <div>
                  <label className="block mb-1 font-medium">Project Name</label>
                  <Input name="projectName" value={projForm.projectName} onChange={handleProjInputChange} required disabled={savingProj} />
                </div>
                <div>
                  <label className="block mb-1 font-medium">Tools Used</label>
                  <Input name="tools" value={projForm.tools} onChange={handleProjInputChange} required disabled={savingProj} />
                </div>
                <div>
                  <label className="block mb-1 font-medium">Project Link</label>
                  <Input name="link" value={projForm.link} onChange={handleProjInputChange} required disabled={savingProj} />
                </div>
                <div>
                  <label className="block mb-1 font-medium">Tag</label>
                  <Input name="tag" value={projForm.tag} onChange={handleProjInputChange} required placeholder="e.g. Web, ML, App" disabled={savingProj} />
                </div>
                <div>
                  <label className="block mb-1 font-medium">Description <span className="text-xs text-muted-foreground">(one bullet per line)</span></label>
                  <Textarea name="description" value={projForm.description} onChange={handleProjInputChange} required placeholder="Enter each bullet point on a new line" disabled={savingProj} />
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={savingProj}>
                    {savingProj ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Add
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </section>
      )}
      {tab === "skills" && (
        <section>
          <h2 className="text-2xl font-bold mb-4">Skills</h2>
          {skills.length === 0 ? (
            <p className="text-muted-foreground">No skill entries found.</p>
          ) : (
            skills.map((skill, idx) => (
              <Card className="p-6 mb-4" key={idx}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="text-base font-semibold"><span className="font-bold">Skills:</span> <pre className="whitespace-pre-wrap break-words inline-block align-top m-0 p-0 bg-transparent border-0 shadow-none">{skill.skills}</pre></div>
                  </div>
                  <div className="text-right">
                    <div className="inline-block bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded mb-1">{skill.tag}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleCopy(
                    `Skills: ${skill.skills}\nTag: ${skill.tag}`
                  )}>Copy</Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" onClick={() => setDeleteId(skill.id!)}>Delete</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure you want to delete this entry?</AlertDialogTitle>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
                        <AlertDialogAction disabled={deleting} onClick={() => handleDelete(skill.id!)}>
                          {deleting && deleteId === skill.id ? <Loader2 className="h-4 w-4 animate-spin mr-2 inline" /> : null}
                          Yes, Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </Card>
            ))
          )}
          <Dialog open={openSkill} onOpenChange={setOpenSkill}>
            <DialogTrigger asChild>
              <Button className="mt-2" variant="default">+ Add Skill</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Skill</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddSkill} className="space-y-4">
                <div>
                  <label className="block mb-1 font-medium">Skills</label>
                  <Textarea name="skills" value={skillForm.skills} onChange={handleSkillInputChange} required disabled={savingSkill} rows={8} placeholder="Enter your skills, one per line or as a list" />
                </div>
                <div>
                  <label className="block mb-1 font-medium">Tag</label>
                  <Input name="tag" value={skillForm.tag} onChange={handleSkillInputChange} required placeholder="e.g. Programming, Data Science" disabled={savingSkill} />
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={savingSkill}>
                    {savingSkill ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Add
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </section>
      )}
      {tab !== "experience" && tab !== "education" && tab !== "projects" && tab !== "skills" && (
        <section className="text-muted-foreground text-center py-12">
          <span>Section under construction</span>
        </section>
      )}
    </div>
  );
}