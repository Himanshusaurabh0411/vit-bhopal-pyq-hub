"use client";

import Image from "next/image";
import { useMemo, useState, type FormEvent } from "react";
import {
  BookOpen,
  Calculator,
  CalendarDays,
  CheckCircle2,
  Download,
  FileSearch,
  FileText,
  Filter,
  GraduationCap,
  Layers,
  Library,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UploadCloud,
  Users,
  type LucideIcon
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type PaperStatus = "Verified" | "Pending review";
type Grade = "S" | "A" | "B" | "C" | "D" | "E" | "F" | "N";

type QuestionPaper = {
  id: string;
  title: string;
  subject: string;
  course: string;
  semester: string;
  year: string;
  examType: string;
  pages: number;
  downloads: number;
  uploadedBy: string;
  uploadedAt: string;
  status: PaperStatus;
  tags: string[];
  fileName?: string;
  fileUrl?: string;
};

type UploadForm = {
  title: string;
  subject: string;
  course: string;
  semester: string;
  year: string;
  examType: string;
};

type GpaCourse = {
  id: number;
  name: string;
  credits: string;
  grade: Grade;
};

const campusName = "VIT Bhopal Campus";

const subjects = [
  "All subjects",
  "Problem Solving and Programming",
  "Data Structures and Algorithms",
  "Calculus and Linear Algebra",
  "Engineering Physics",
  "Basic Electrical and Electronics",
  "Digital Logic Design",
  "Technical English"
];

const semesters = ["All semesters", "Semester 1", "Semester 2", "Semester 3", "Semester 4", "Semester 5", "Semester 6"];
const years = ["All years", "2026", "2025", "2024", "2023", "2022"];
const gradeScale: { grade: Grade; points: number; label: string }[] = [
  { grade: "S", points: 10, label: "S - 10" },
  { grade: "A", points: 9, label: "A - 9" },
  { grade: "B", points: 8, label: "B - 8" },
  { grade: "C", points: 7, label: "C - 7" },
  { grade: "D", points: 6, label: "D - 6" },
  { grade: "E", points: 5, label: "E - 5" },
  { grade: "F", points: 0, label: "F - 0" },
  { grade: "N", points: 0, label: "N - 0" }
];

const gradePointMap: Record<Grade, number> = {
  S: 10,
  A: 9,
  B: 8,
  C: 7,
  D: 6,
  E: 5,
  F: 0,
  N: 0
};

const initialPapers: QuestionPaper[] = [
  {
    id: "vitb-dsa-2025",
    title: "Data Structures and Algorithms FAT Paper",
    subject: "Data Structures and Algorithms",
    course: "B.Tech CSE Core",
    semester: "Semester 3",
    year: "2025",
    examType: "FAT",
    pages: 9,
    downloads: 1840,
    uploadedBy: "VIT Bhopal CSE Study Circle",
    uploadedAt: "2 days ago",
    status: "Verified",
    tags: ["FFCS", "Trees", "Graphs"]
  },
  {
    id: "vitb-calculus-2025",
    title: "Calculus and Linear Algebra CAT-II Paper",
    subject: "Calculus and Linear Algebra",
    course: "B.Tech First Year",
    semester: "Semester 1",
    year: "2025",
    examType: "CAT-II",
    pages: 7,
    downloads: 2310,
    uploadedBy: "VIT Bhopal Maths Club",
    uploadedAt: "1 week ago",
    status: "Verified",
    tags: ["Matrices", "Derivatives", "Series"]
  },
  {
    id: "vitb-physics-2024",
    title: "Engineering Physics FAT Question Paper",
    subject: "Engineering Physics",
    course: "B.Tech First Year",
    semester: "Semester 1",
    year: "2024",
    examType: "FAT",
    pages: 6,
    downloads: 1294,
    uploadedBy: "VIT Bhopal Student Archive",
    uploadedAt: "3 weeks ago",
    status: "Verified",
    tags: ["Optics", "Quantum", "Waves"]
  },
  {
    id: "vitb-beee-2024",
    title: "Basic Electrical and Electronics Mid Term Paper",
    subject: "Basic Electrical and Electronics",
    course: "B.Tech Core Engineering",
    semester: "Semester 2",
    year: "2024",
    examType: "Mid Term",
    pages: 5,
    downloads: 978,
    uploadedBy: "VIT Bhopal EEE Batch",
    uploadedAt: "1 month ago",
    status: "Verified",
    tags: ["Networks", "AC", "Devices"]
  },
  {
    id: "vitb-dld-2023",
    title: "Digital Logic Design FAT Paper",
    subject: "Digital Logic Design",
    course: "B.Tech CSE AIML",
    semester: "Semester 3",
    year: "2023",
    examType: "FAT",
    pages: 8,
    downloads: 765,
    uploadedBy: "VIT Bhopal Tech Forum",
    uploadedAt: "2 months ago",
    status: "Verified",
    tags: ["K-map", "Sequential", "Boolean"]
  },
  {
    id: "vitb-english-2022",
    title: "Technical English CAT-I Question Paper",
    subject: "Technical English",
    course: "B.Tech First Year",
    semester: "Semester 1",
    year: "2022",
    examType: "CAT-I",
    pages: 4,
    downloads: 1127,
    uploadedBy: "VIT Bhopal Seniors",
    uploadedAt: "4 months ago",
    status: "Verified",
    tags: ["Communication", "Grammar", "Writing"]
  }
];

const defaultForm: UploadForm = {
  title: "",
  subject: "Problem Solving and Programming",
  course: "",
  semester: "Semester 1",
  year: "2026",
  examType: "FAT"
};

const defaultGpaCourses: GpaCourse[] = [
  { id: 1, name: "Course 1", credits: "4", grade: "S" },
  { id: 2, name: "Course 2", credits: "3", grade: "A" },
  { id: 3, name: "Course 3", credits: "3", grade: "B" },
  { id: 4, name: "Course 4", credits: "2", grade: "A" },
  { id: 5, name: "Course 5", credits: "1", grade: "S" }
];

const formatDownloads = (value: number) =>
  new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1
  }).format(value);

export function QuestionPaperPortal() {
  const [papers, setPapers] = useState<QuestionPaper[]>(initialPapers);
  const [selectedSubject, setSelectedSubject] = useState("All subjects");
  const [selectedSemester, setSelectedSemester] = useState("All semesters");
  const [selectedYear, setSelectedYear] = useState("All years");
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<UploadForm>(defaultForm);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [gpaCourses, setGpaCourses] = useState<GpaCourse[]>(defaultGpaCourses);

  const filteredPapers = useMemo(() => {
    const search = query.trim().toLowerCase();

    return papers.filter((paper) => {
      const matchesSubject = selectedSubject === "All subjects" || paper.subject === selectedSubject;
      const matchesSemester = selectedSemester === "All semesters" || paper.semester === selectedSemester;
      const matchesYear = selectedYear === "All years" || paper.year === selectedYear;
      const searchableText = [paper.title, paper.subject, paper.course, campusName, paper.examType, ...paper.tags]
        .join(" ")
        .toLowerCase();
      const matchesSearch = !search || searchableText.includes(search);

      return matchesSubject && matchesSemester && matchesYear && matchesSearch;
    });
  }, [papers, query, selectedSemester, selectedSubject, selectedYear]);

  const gpaSummary = useMemo(() => {
    return gpaCourses.reduce(
      (summary, course) => {
        const credits = Number(course.credits);
        if (!Number.isFinite(credits) || credits <= 0) return summary;

        return {
          totalCredits: summary.totalCredits + credits,
          totalGradePoints: summary.totalGradePoints + credits * gradePointMap[course.grade]
        };
      },
      { totalCredits: 0, totalGradePoints: 0 }
    );
  }, [gpaCourses]);

  const verifiedCount = papers.filter((paper) => paper.status === "Verified").length;
  const pendingCount = papers.length - verifiedCount;
  const totalDownloads = papers.reduce((total, paper) => total + paper.downloads, 0);
  const gpa = gpaSummary.totalCredits > 0 ? gpaSummary.totalGradePoints / gpaSummary.totalCredits : 0;

  function updateForm(field: keyof UploadForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function updateGpaCourse(id: number, field: keyof Omit<GpaCourse, "id">, value: string) {
    setGpaCourses((current) =>
      current.map((course) => (course.id === id ? { ...course, [field]: value } : course))
    );
  }

  function addGpaCourse() {
    setGpaCourses((current) => [
      ...current,
      { id: Date.now(), name: `Course ${current.length + 1}`, credits: "3", grade: "A" }
    ]);
  }

  function removeGpaCourse(id: number) {
    setGpaCourses((current) => {
      if (current.length === 1) return [{ id, name: "Course 1", credits: "", grade: "A" }];
      return current.filter((course) => course.id !== id);
    });
  }

  function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.title.trim() || !form.course.trim()) {
      toast.error("Please add the paper title and VIT Bhopal course details.");
      return;
    }

    if (!selectedFile) {
      toast.error("Please choose a PDF or image of the VIT Bhopal question paper.");
      return;
    }

    const uploadedPaper: QuestionPaper = {
      id: `paper-${Date.now()}`,
      title: form.title.trim(),
      subject: form.subject,
      course: form.course.trim(),
      semester: form.semester,
      year: form.year,
      examType: form.examType,
      pages: Math.max(1, Math.round(selectedFile.size / 280000)),
      downloads: 0,
      uploadedBy: "VIT Bhopal student upload",
      uploadedAt: "Just now",
      status: "Pending review",
      tags: ["VIT Bhopal", selectedFile.type.includes("pdf") ? "PDF" : "Image"],
      fileName: selectedFile.name,
      fileUrl: URL.createObjectURL(selectedFile)
    };

    setPapers((current) => [uploadedPaper, ...current]);
    setForm(defaultForm);
    setSelectedFile(null);
    setFileInputKey((current) => current + 1);
    toast.success("VIT Bhopal paper uploaded for review.");
  }

  function handleDownload(paper: QuestionPaper) {
    if (paper.fileUrl) {
      return;
    }

    toast.info("This VIT Bhopal sample listing is ready for storage integration.");
  }

  return (
    <main className="min-h-screen bg-[#f5f8fa] text-[#18222f]">
      <section className="border-b border-[#d9e2e7] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] bg-[#0f766e] text-white shadow-sm">
              <Library className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-lg font-bold leading-tight text-[#14212d]">VIT Bhopal Paper Hub</p>
              <p className="truncate text-sm text-[#667789]">Campus-only papers and GPA calculator</p>
            </div>
          </div>
          <div className="hidden items-center gap-2 rounded-[8px] border border-[#d9e2e7] bg-[#f7fafb] px-3 py-2 text-sm font-semibold text-[#334155] sm:flex">
            <ShieldCheck className="h-4 w-4 text-[#0f766e]" aria-hidden="true" />
            VIT Bhopal only
          </div>
        </div>
      </section>

      <section className="border-b border-[#d9e2e7] bg-[#edf4f5]">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)] lg:px-8">
          <div className="grid gap-5">
            <div className="relative min-h-[300px] overflow-hidden rounded-[8px] border border-[#cddde2] bg-[#102a34]">
              <Image
                src="/papers/question-papers-banner.png"
                alt="Stacked university question papers on a library study desk"
                fill
                priority
                sizes="(min-width: 1024px) 760px, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#061b22]/92 via-[#061b22]/68 to-transparent" />
              <div className="relative flex max-w-2xl flex-col gap-5 p-5 text-white sm:p-7">
                <div className="w-fit rounded-[8px] border border-white/20 bg-white/12 px-3 py-1 text-sm font-semibold backdrop-blur">
                  Strictly for {campusName}
                </div>
                <div>
                  <h1 className="max-w-xl text-3xl font-bold leading-tight sm:text-4xl">
                    VIT Bhopal previous year papers and GPA calculator.
                  </h1>
                  <p className="mt-3 max-w-2xl text-base leading-7 text-white/82">
                    Browse campus papers by subject, semester, and exam type. Uploads from other colleges are not accepted.
                  </p>
                </div>
                <div className="grid max-w-xl gap-3 sm:grid-cols-3">
                  <Metric icon={FileText} label="Papers" value={`${papers.length}+`} />
                  <Metric icon={BookOpen} label="Subjects" value={`${subjects.length - 1}`} />
                  <Metric icon={Calculator} label="GPA scale" value="10" />
                </div>
              </div>
            </div>

            <div className="grid gap-3 rounded-[8px] border border-[#d4e0e5] bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.08em] text-[#0f766e]">
                <Filter className="h-4 w-4" aria-hidden="true" />
                VIT Bhopal paper finder
              </div>
              <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_180px_150px]">
                <label className="relative block">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667789]" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search VIT Bhopal paper, subject, or course"
                    className="border-[#cbd8de] bg-white pl-9 text-[#18222f] placeholder:text-[#7d8c9b] focus:border-[#0f766e] focus:bg-white"
                  />
                </label>
                <SelectControl value={selectedSemester} onChange={setSelectedSemester} options={semesters} />
                <SelectControl value={selectedYear} onChange={setSelectedYear} options={years} />
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {subjects.map((subject) => (
                  <button
                    key={subject}
                    type="button"
                    onClick={() => setSelectedSubject(subject)}
                    className={cn(
                      "h-10 shrink-0 rounded-[8px] border px-3 text-sm font-semibold transition",
                      selectedSubject === subject
                        ? "border-[#0f766e] bg-[#0f766e] text-white shadow-sm"
                        : "border-[#d5e0e5] bg-[#f7fafb] text-[#435466] hover:border-[#9ab7be]"
                    )}
                  >
                    {subject}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:content-start">
            <form onSubmit={handleUpload} className="rounded-[8px] border border-[#d4e0e5] bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.08em] text-[#0f766e]">VIT Bhopal upload</p>
                  <h2 className="mt-1 text-2xl font-bold text-[#14212d]">Share a campus paper</h2>
                </div>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] bg-[#fff7ed] text-[#c2410c]">
                  <UploadCloud className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>

              <div className="mt-5 grid gap-3">
                <div className="rounded-[8px] border border-[#d4e0e5] bg-[#f7fafb] px-3 py-2 text-sm font-bold text-[#334155]">
                  Campus locked: {campusName}
                </div>
                <Input
                  value={form.title}
                  onChange={(event) => updateForm("title", event.target.value)}
                  placeholder="Paper title"
                  className="border-[#cbd8de] bg-white text-[#18222f] placeholder:text-[#7d8c9b] focus:border-[#0f766e] focus:bg-white"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <SelectControl
                    value={form.subject}
                    onChange={(value) => updateForm("subject", value)}
                    options={subjects.filter((subject) => subject !== "All subjects")}
                  />
                  <SelectControl
                    value={form.semester}
                    onChange={(value) => updateForm("semester", value)}
                    options={semesters.filter((semester) => semester !== "All semesters")}
                  />
                </div>
                <Input
                  value={form.course}
                  onChange={(event) => updateForm("course", event.target.value)}
                  placeholder="Course, e.g. B.Tech CSE Core"
                  className="border-[#cbd8de] bg-white text-[#18222f] placeholder:text-[#7d8c9b] focus:border-[#0f766e] focus:bg-white"
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <SelectControl value={form.year} onChange={(value) => updateForm("year", value)} options={years.slice(1)} />
                  <SelectControl
                    value={form.examType}
                    onChange={(value) => updateForm("examType", value)}
                    options={["FAT", "CAT-I", "CAT-II", "Mid Term", "Lab FAT", "Quiz"]}
                  />
                </div>
                <label className="flex min-h-[118px] cursor-pointer flex-col items-center justify-center rounded-[8px] border border-dashed border-[#9ab7be] bg-[#f7fafb] px-4 py-5 text-center transition hover:border-[#0f766e] hover:bg-[#eef7f6]">
                  <UploadCloud className="h-6 w-6 text-[#0f766e]" aria-hidden="true" />
                  <span className="mt-2 text-sm font-bold text-[#14212d]">
                    {selectedFile ? selectedFile.name : "Choose VIT Bhopal PDF or image"}
                  </span>
                  <span className="mt-1 text-xs text-[#667789]">
                    {selectedFile ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB selected` : "PDF, JPG, PNG, or WebP"}
                  </span>
                  <input
                    key={fileInputKey}
                    type="file"
                    className="sr-only"
                    accept=".pdf,image/png,image/jpeg,image/webp"
                    onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
                  />
                </label>
                <Button type="submit" variant="primary" className="h-12 bg-[#14212d] text-white hover:bg-[#243647]">
                  <UploadCloud className="h-4 w-4" aria-hidden="true" />
                  Submit for review
                </Button>
              </div>
            </form>

            <section className="rounded-[8px] border border-[#d4e0e5] bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-bold uppercase tracking-[0.08em] text-[#0f766e]">VIT GPA calculator</p>
                  <h2 className="mt-1 text-2xl font-bold text-[#14212d]">{gpa.toFixed(2)}</h2>
                </div>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] bg-[#eef6ff] text-[#2563eb]">
                  <Calculator className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-[8px] bg-[#f7fafb] p-3">
                  <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#667789]">Credits</p>
                  <p className="mt-1 text-xl font-bold text-[#14212d]">{gpaSummary.totalCredits.toFixed(1)}</p>
                </div>
                <div className="rounded-[8px] bg-[#f7fafb] p-3">
                  <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#667789]">Grade points</p>
                  <p className="mt-1 text-xl font-bold text-[#14212d]">{gpaSummary.totalGradePoints.toFixed(1)}</p>
                </div>
              </div>

              <div className="mt-4 grid gap-3">
                {gpaCourses.map((course) => (
                  <div key={course.id} className="grid gap-2 rounded-[8px] border border-[#d4e0e5] bg-[#fbfdfe] p-3">
                    <Input
                      value={course.name}
                      onChange={(event) => updateGpaCourse(course.id, "name", event.target.value)}
                      placeholder="Course name"
                      className="border-[#cbd8de] bg-white text-[#18222f] placeholder:text-[#7d8c9b] focus:border-[#0f766e] focus:bg-white"
                    />
                    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_42px] gap-2">
                      <Input
                        value={course.credits}
                        onChange={(event) => updateGpaCourse(course.id, "credits", event.target.value)}
                        type="number"
                        min="0"
                        step="0.5"
                        inputMode="decimal"
                        placeholder="Credits"
                        className="border-[#cbd8de] bg-white text-[#18222f] placeholder:text-[#7d8c9b] focus:border-[#0f766e] focus:bg-white"
                      />
                      <SelectControl
                        value={course.grade}
                        onChange={(value) => updateGpaCourse(course.id, "grade", value as Grade)}
                        options={gradeScale.map((item) => item.label)}
                        valueMap={(label) => label.slice(0, 1)}
                      />
                      <button
                        type="button"
                        onClick={() => removeGpaCourse(course.id)}
                        className="flex h-11 items-center justify-center rounded-[8px] border border-[#d4e0e5] bg-white text-[#c2410c] transition hover:border-[#f0ab8b] hover:bg-[#fff7ed]"
                        aria-label={`Remove ${course.name || "course"}`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                type="button"
                variant="glass"
                className="mt-3 h-10 w-full border-[#cbd8de] bg-[#f7fafb] text-[#18222f] hover:border-[#9ab7be] hover:bg-[#eef7f6]"
                onClick={addGpaCourse}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add course
              </Button>

              <div className="mt-4 rounded-[8px] border border-[#d4e0e5] bg-[#f7fafb] p-3 text-sm leading-6 text-[#526373]">
                <span className="font-bold text-[#14212d]">Scale:</span>{" "}
                {gradeScale.map((item) => item.label.replace(" - ", "=")).join(", ")}. GPA = sum of credits x grade
                points divided by total credits.
              </div>
            </section>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:px-8">
        <aside className="grid gap-3 lg:content-start">
          <StatusTile icon={ShieldCheck} label="Campus scope" value="VIT Bhopal" accent="text-[#0f766e]" />
          <StatusTile icon={CheckCircle2} label="Verified papers" value={verifiedCount.toString()} accent="text-[#0f766e]" />
          <StatusTile icon={CalendarDays} label="Pending review" value={pendingCount.toString()} accent="text-[#c2410c]" />
          <StatusTile icon={Users} label="Student uploads" value="Open" accent="text-[#2563eb]" />
        </aside>

        <div className="grid gap-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.08em] text-[#0f766e]">Question papers</p>
              <h2 className="mt-1 text-2xl font-bold text-[#14212d]">{filteredPapers.length} VIT Bhopal papers found</h2>
            </div>
            <p className="max-w-xl text-sm leading-6 text-[#667789]">
              Every listing is scoped to VIT Bhopal so the archive stays useful for campus exam preparation.
            </p>
          </div>

          <div className="grid gap-3">
            {filteredPapers.map((paper) => (
              <article key={paper.id} className="rounded-[8px] border border-[#d4e0e5] bg-white p-4 shadow-sm">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex h-7 items-center rounded-[8px] px-2.5 text-xs font-bold",
                          paper.status === "Verified"
                            ? "bg-[#ecfdf5] text-[#047857]"
                            : "bg-[#fff7ed] text-[#c2410c]"
                        )}
                      >
                        {paper.status}
                      </span>
                      <span className="inline-flex h-7 items-center rounded-[8px] bg-[#eef6ff] px-2.5 text-xs font-bold text-[#2563eb]">
                        {paper.subject}
                      </span>
                    </div>
                    <h3 className="mt-3 text-xl font-bold leading-snug text-[#14212d]">{paper.title}</h3>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-[#667789]">
                      <span className="inline-flex items-center gap-1.5">
                        <GraduationCap className="h-4 w-4" aria-hidden="true" />
                        {paper.course}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Layers className="h-4 w-4" aria-hidden="true" />
                        {paper.semester}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4" aria-hidden="true" />
                        {paper.year}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-[#667789]">
                      {campusName} - {paper.examType} - {paper.pages} pages
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {paper.tags.map((tag) => (
                        <span key={tag} className="rounded-[8px] bg-[#f1f5f9] px-2.5 py-1 text-xs font-semibold text-[#475569]">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid min-w-[150px] gap-3 md:justify-items-end">
                    <div className="text-left md:text-right">
                      <p className="text-sm font-bold text-[#14212d]">{formatDownloads(paper.downloads)} downloads</p>
                      <p className="text-xs text-[#667789]">Uploaded by {paper.uploadedBy}</p>
                      <p className="text-xs text-[#667789]">{paper.uploadedAt}</p>
                    </div>
                    {paper.fileUrl ? (
                      <a
                        href={paper.fileUrl}
                        download={paper.fileName}
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] bg-[#0f766e] px-3 text-sm font-bold text-white transition hover:bg-[#115e59]"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        Download
                      </a>
                    ) : (
                      <Button
                        type="button"
                        variant="glass"
                        className="h-10 border-[#cbd8de] bg-[#f7fafb] text-[#18222f] hover:border-[#9ab7be] hover:bg-[#eef7f6]"
                        onClick={() => handleDownload(paper)}
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        Download
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            ))}

            {filteredPapers.length === 0 ? (
              <div className="rounded-[8px] border border-dashed border-[#b8cbd2] bg-white p-8 text-center">
                <FileSearch className="mx-auto h-9 w-9 text-[#0f766e]" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-bold text-[#14212d]">No VIT Bhopal papers found</h3>
                <p className="mt-1 text-sm text-[#667789]">Try a different subject, year, or search keyword.</p>
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}

function SelectControl({
  value,
  onChange,
  options,
  valueMap
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  valueMap?: (option: string) => string;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-11 w-full rounded-[8px] border border-[#cbd8de] bg-white px-3 text-sm font-semibold text-[#18222f] outline-none transition focus:border-[#0f766e]"
    >
      {options.map((option) => {
        const optionValue = valueMap ? valueMap(option) : option;
        return (
          <option key={option} value={optionValue}>
            {option}
          </option>
        );
      })}
    </select>
  );
}

function Metric({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="rounded-[8px] border border-white/18 bg-white/12 p-3 backdrop-blur">
      <Icon className="h-4 w-4 text-[#fbbf24]" aria-hidden="true" />
      <p className="mt-2 text-xl font-bold leading-none">{value}</p>
      <p className="mt-1 text-xs font-semibold text-white/72">{label}</p>
    </div>
  );
}

function StatusTile({
  icon: Icon,
  label,
  value,
  accent
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="rounded-[8px] border border-[#d4e0e5] bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#667789]">{label}</p>
          <p className="mt-1 text-2xl font-bold text-[#14212d]">{value}</p>
        </div>
        <Icon className={cn("h-5 w-5", accent)} aria-hidden="true" />
      </div>
    </div>
  );
}
