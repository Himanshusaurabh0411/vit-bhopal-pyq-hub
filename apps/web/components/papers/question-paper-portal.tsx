"use client";

import Image from "next/image";
import { useMemo, useState, type CSSProperties, type FormEvent } from "react";
import {
  BarChart3,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Calculator,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileImage,
  FileSearch,
  FileText,
  Filter,
  Flag,
  GraduationCap,
  Heart,
  Home,
  Layers,
  Library,
  Maximize2,
  MessageSquare,
  Moon,
  Paperclip,
  Plus,
  Search,
  Send,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  ThumbsUp,
  Trash2,
  UploadCloud,
  UserRound,
  Users,
  X,
  ZoomIn,
  ZoomOut,
  type LucideIcon
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type View = "home" | "library" | "viewer" | "upload" | "calculator" | "admin";
type PaperStatus = "Approved" | "Pending approval" | "Rejected";
type FileKind = "PDF" | "Image";
type Grade = "S" | "A" | "B" | "C" | "D" | "E" | "F";

type QuestionPaper = {
  id: string;
  subject: string;
  courseCode: string;
  title: string;
  branch: string;
  semester: string;
  examType: string;
  year: string;
  faculty: string;
  uploaderName: string;
  uploaderBranch: string;
  uploadDate: string;
  downloadCount: number;
  likes: number;
  bookmarks: number;
  pages: number;
  status: PaperStatus;
  fileKind: FileKind;
  badge: string;
  tags: string[];
  comments: string[];
  fileName?: string;
  fileUrl?: string;
};

type UploadForm = {
  subject: string;
  courseCode: string;
  branch: string;
  semester: string;
  examType: string;
  year: string;
  faculty: string;
};

type GpaCourse = {
  id: number;
  credits: string;
  grade: Grade;
};

type SemesterGpa = {
  id: number;
  semester: string;
  gpa: string;
  credits: string;
};

const campusName = "VIT Bhopal University";
const configuredAdminEmail = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "your-gmail@gmail.com").toLowerCase();

const branches = [
  "CSE",
  "CSE Cloud Computing",
  "AI/ML",
  "ECE",
  "Mechanical",
  "Civil",
  "EEE",
  "Cyber Security"
];

const semesters = ["1", "2", "3", "4", "5", "6", "7", "8"];
const examTypes = ["CAT", "FAT", "Mid Sem", "End Sem", "Lab", "Quiz"];
const years = ["2026", "2025", "2024", "2023", "2022"];

const gradeScale: { grade: Grade; points: number }[] = [
  { grade: "S", points: 10 },
  { grade: "A", points: 9 },
  { grade: "B", points: 8 },
  { grade: "C", points: 7 },
  { grade: "D", points: 6 },
  { grade: "E", points: 5 },
  { grade: "F", points: 0 }
];

const gradePoints: Record<Grade, number> = {
  S: 10,
  A: 9,
  B: 8,
  C: 7,
  D: 6,
  E: 5,
  F: 0
};

const searchExamples = [
  "CSE1001 FAT 2024",
  "Python CAT 1",
  "EEE 2nd semester",
  "Digital Literacy CSE0001",
  "DBMS End Sem 2025",
  "Thermodynamics Mechanical"
];

const initialPapers: QuestionPaper[] = [
  {
    id: "paper-cse1001-2024-fat",
    subject: "Problem Solving and Programming",
    courseCode: "CSE1001",
    title: "Python Programming FAT Question Paper",
    branch: "CSE",
    semester: "1",
    examType: "FAT",
    year: "2024",
    faculty: "Dr. A. Sharma",
    uploaderName: "Aarav Mehta",
    uploaderBranch: "CSE Core",
    uploadDate: "May 28, 2026",
    downloadCount: 3240,
    likes: 412,
    bookmarks: 118,
    pages: 8,
    status: "Approved",
    fileKind: "PDF",
    badge: "Top contributor",
    tags: ["Python", "Functions", "Loops", "Campus verified"],
    comments: ["Good mix of output tracing and coding questions.", "Question 4 repeats in many practice sets."]
  },
  {
    id: "paper-cse2001-2025-cat",
    subject: "Data Structures and Algorithms",
    courseCode: "CSE2001",
    title: "DSA CAT-I Paper",
    branch: "CSE",
    semester: "3",
    examType: "CAT",
    year: "2025",
    faculty: "Prof. Kavita Rao",
    uploaderName: "Ishita Nair",
    uploaderBranch: "CSE Cloud Computing",
    uploadDate: "May 22, 2026",
    downloadCount: 2890,
    likes: 361,
    bookmarks: 176,
    pages: 5,
    status: "Approved",
    fileKind: "PDF",
    badge: "Verified uploader",
    tags: ["Stacks", "Queues", "Trees", "CSE"],
    comments: ["Tree traversal appeared with a similar marking pattern.", "The dry run questions are useful for CAT."]
  },
  {
    id: "paper-cse1001-2025-cat",
    subject: "Problem Solving and Programming",
    courseCode: "CSE1001",
    title: "Python Programming CAT-I Question Paper",
    branch: "CSE",
    semester: "1",
    examType: "CAT",
    year: "2025",
    faculty: "Dr. A. Sharma",
    uploaderName: "Tanvi Gupta",
    uploaderBranch: "CSE",
    uploadDate: "May 20, 2026",
    downloadCount: 1984,
    likes: 244,
    bookmarks: 97,
    pages: 4,
    status: "Approved",
    fileKind: "PDF",
    badge: "First-year helper",
    tags: ["Python", "CAT 1", "Conditionals", "Campus verified"],
    comments: ["Good for output prediction and basic loops."]
  },
  {
    id: "paper-cse0001-2024-quiz",
    subject: "Digital Literacy",
    courseCode: "CSE0001",
    title: "Digital Literacy Quiz Bank",
    branch: "CSE",
    semester: "1",
    examType: "Quiz",
    year: "2024",
    faculty: "Dr. N. Singh",
    uploaderName: "Mira Joshi",
    uploaderBranch: "AI/ML",
    uploadDate: "May 18, 2026",
    downloadCount: 1812,
    likes: 226,
    bookmarks: 93,
    pages: 4,
    status: "Approved",
    fileKind: "Image",
    badge: "Helpful notes",
    tags: ["Digital tools", "MCQ", "First year"],
    comments: ["Useful for quick revision before the quiz."]
  },
  {
    id: "paper-mat1001-2025-fat",
    subject: "Calculus and Linear Algebra",
    courseCode: "MAT1001",
    title: "Calculus and Linear Algebra FAT Paper",
    branch: "CSE",
    semester: "1",
    examType: "FAT",
    year: "2025",
    faculty: "Dr. R. Banerjee",
    uploaderName: "Rohan Patel",
    uploaderBranch: "ECE",
    uploadDate: "May 14, 2026",
    downloadCount: 4120,
    likes: 510,
    bookmarks: 242,
    pages: 9,
    status: "Approved",
    fileKind: "PDF",
    badge: "Most downloaded",
    tags: ["Matrices", "Eigenvalues", "Integration"],
    comments: ["Matrices had the highest weightage.", "Formula sheet was not provided for this one."]
  },
  {
    id: "paper-ece1002-2024-mid",
    subject: "Digital Logic Design",
    courseCode: "ECE1002",
    title: "Digital Logic Design Mid Sem",
    branch: "ECE",
    semester: "3",
    examType: "Mid Sem",
    year: "2024",
    faculty: "Prof. A. Menon",
    uploaderName: "Naman Sahu",
    uploaderBranch: "ECE",
    uploadDate: "April 30, 2026",
    downloadCount: 1430,
    likes: 178,
    bookmarks: 64,
    pages: 6,
    status: "Approved",
    fileKind: "PDF",
    badge: "Circuit helper",
    tags: ["K-map", "Boolean algebra", "Flip-flops"],
    comments: ["K-map simplification was direct but lengthy."]
  },
  {
    id: "paper-bee1001-2023-fat",
    subject: "Basic Electrical and Electronics",
    courseCode: "BEE1001",
    title: "BEEE FAT Question Paper",
    branch: "EEE",
    semester: "2",
    examType: "FAT",
    year: "2023",
    faculty: "Dr. P. Kulkarni",
    uploaderName: "Sanya Kapoor",
    uploaderBranch: "Civil",
    uploadDate: "April 20, 2026",
    downloadCount: 2205,
    likes: 293,
    bookmarks: 101,
    pages: 7,
    status: "Approved",
    fileKind: "PDF",
    badge: "Campus archive",
    tags: ["AC circuits", "Diodes", "Transformers"],
    comments: ["Numericals are very close to tutorial sheets."]
  },
  {
    id: "paper-aiml3002-2025-end",
    subject: "Machine Learning",
    courseCode: "AIML3002",
    title: "Machine Learning End Sem Paper",
    branch: "AI/ML",
    semester: "5",
    examType: "End Sem",
    year: "2025",
    faculty: "Dr. V. Iyer",
    uploaderName: "Kabir Arora",
    uploaderBranch: "AI/ML",
    uploadDate: "April 11, 2026",
    downloadCount: 980,
    likes: 152,
    bookmarks: 86,
    pages: 8,
    status: "Approved",
    fileKind: "PDF",
    badge: "AI/ML lead",
    tags: ["Regression", "SVM", "Evaluation"],
    comments: ["Theory and numericals were balanced."]
  },
  {
    id: "paper-mec2004-2024-lab",
    subject: "Thermodynamics",
    courseCode: "MEC2004",
    title: "Thermodynamics Lab FAT",
    branch: "Mechanical",
    semester: "4",
    examType: "Lab",
    year: "2024",
    faculty: "Prof. R. Khan",
    uploaderName: "Dev Malhotra",
    uploaderBranch: "Mechanical",
    uploadDate: "March 27, 2026",
    downloadCount: 745,
    likes: 89,
    bookmarks: 38,
    pages: 3,
    status: "Approved",
    fileKind: "Image",
    badge: "Lab helper",
    tags: ["Heat engine", "Viva", "Experiment"],
    comments: ["Includes viva prompts at the end."]
  },
  {
    id: "paper-civ2002-2023-mid",
    subject: "Surveying",
    courseCode: "CIV2002",
    title: "Surveying Mid Sem Paper",
    branch: "Civil",
    semester: "3",
    examType: "Mid Sem",
    year: "2023",
    faculty: "Dr. S. Nair",
    uploaderName: "Anika Sen",
    uploaderBranch: "Civil",
    uploadDate: "March 12, 2026",
    downloadCount: 612,
    likes: 75,
    bookmarks: 24,
    pages: 5,
    status: "Approved",
    fileKind: "PDF",
    badge: "Civil archive",
    tags: ["Levelling", "Theodolite", "Contours"],
    comments: ["Diagram questions need clean practice."]
  },
  {
    id: "paper-cse3005-2026-fat-pending",
    subject: "Database Management Systems",
    courseCode: "CSE3005",
    title: "DBMS FAT Paper",
    branch: "CSE Cloud Computing",
    semester: "4",
    examType: "FAT",
    year: "2026",
    faculty: "Prof. S. Varma",
    uploaderName: "Aditya Rao",
    uploaderBranch: "CSE Cloud Computing",
    uploadDate: "Today",
    downloadCount: 0,
    likes: 18,
    bookmarks: 9,
    pages: 7,
    status: "Pending approval",
    fileKind: "PDF",
    badge: "Awaiting review",
    tags: ["SQL", "Normalization", "Pending"],
    comments: ["Looks complete, waiting for admin approval."]
  }
];

const defaultUploadForm: UploadForm = {
  subject: "",
  courseCode: "",
  branch: "CSE",
  semester: "1",
  examType: "FAT",
  year: "2026",
  faculty: ""
};

const defaultGpaCourses: GpaCourse[] = [
  { id: 1, credits: "4", grade: "S" },
  { id: 2, credits: "4", grade: "A" },
  { id: 3, credits: "2", grade: "A" },
  { id: 4, credits: "3", grade: "B" }
];

const defaultSemesterGpas: SemesterGpa[] = [
  { id: 1, semester: "Semester 1", gpa: "8.74", credits: "22" },
  { id: 2, semester: "Semester 2", gpa: "8.92", credits: "21" }
];

const navItems: { id: View; label: string; icon: LucideIcon }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "library", label: "Library", icon: Library },
  { id: "upload", label: "Upload", icon: UploadCloud },
  { id: "calculator", label: "GPA", icon: Calculator },
  { id: "admin", label: "Admin", icon: ShieldCheck }
];

const openContributor = {
  name: "Open student contributor",
  branch: "VIT Bhopal"
};

const contributors = [
  { name: "Aarav Mehta", branch: "CSE", uploads: 42, points: 1260 },
  { name: "Ishita Nair", branch: "CSE Cloud Computing", uploads: 37, points: 1110 },
  { name: "Mira Joshi", branch: "AI/ML", uploads: 29, points: 870 },
  { name: "Rohan Patel", branch: "ECE", uploads: 24, points: 720 }
];

const searchedSubjects = [
  { label: "MAT1001 Calculus", value: "34%" },
  { label: "CSE2001 DSA", value: "28%" },
  { label: "CSE1001 Python", value: "22%" },
  { label: "CSE3005 DBMS", value: "16%" }
];

const formatCompact = (value: number) =>
  new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1
  }).format(value);

function ordinalSemester(value: string) {
  const semester = Number(value);
  if (!Number.isFinite(semester)) return value;
  const suffix = semester === 1 ? "st" : semester === 2 ? "nd" : semester === 3 ? "rd" : "th";
  return `${semester}${suffix}`;
}

export function QuestionPaperPortal() {
  const [activeView, setActiveView] = useState<View>("home");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [papers, setPapers] = useState<QuestionPaper[]>(initialPapers);
  const [selectedPaperId, setSelectedPaperId] = useState(initialPapers[0].id);
  const [query, setQuery] = useState("");
  const [branchFilter, setBranchFilter] = useState("All branches");
  const [semesterFilter, setSemesterFilter] = useState("All semesters");
  const [examFilter, setExamFilter] = useState("All exam types");
  const [yearFilter, setYearFilter] = useState("All years");
  const [sortBy, setSortBy] = useState("Most downloaded");
  const [uploadForm, setUploadForm] = useState<UploadForm>(defaultUploadForm);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [likedPaperIds, setLikedPaperIds] = useState<string[]>(["paper-cse1001-2024-fat"]);
  const [savedPaperIds, setSavedPaperIds] = useState<string[]>(["paper-mat1001-2025-fat", "paper-cse2001-2025-cat"]);
  const [reportedPaperIds, setReportedPaperIds] = useState<string[]>([]);
  const [viewerPage, setViewerPage] = useState(1);
  const [viewerZoom, setViewerZoom] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [commentDraft, setCommentDraft] = useState("");
  const [gpaCourses, setGpaCourses] = useState<GpaCourse[]>(defaultGpaCourses);
  const [semesterGpas, setSemesterGpas] = useState<SemesterGpa[]>(defaultSemesterGpas);
  const [adminEmail, setAdminEmail] = useState("");
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);

  const isDark = theme === "dark";
  const selectedPaper = papers.find((paper) => paper.id === selectedPaperId) ?? papers[0];
  const approvedPapers = papers.filter((paper) => paper.status === "Approved");
  const pendingPapers = papers.filter((paper) => paper.status === "Pending approval");
  const subjects = useMemo(() => Array.from(new Set(papers.map((paper) => paper.subject))).sort(), [papers]);

  const filteredPapers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const searchTerms = normalizedQuery.split(/\s+/).filter(Boolean);

    const result = approvedPapers.filter((paper) => {
      const searchable = [
        paper.subject,
        paper.courseCode,
        paper.title,
        paper.branch,
        paper.semester,
        `Semester ${paper.semester}`,
        `${ordinalSemester(paper.semester)} semester`,
        paper.examType,
        paper.year,
        paper.faculty,
        paper.uploaderName,
        ...paper.tags
      ]
        .join(" ")
        .toLowerCase();
      const matchesSearch = searchTerms.length === 0 || searchTerms.every((term) => searchable.includes(term));
      const matchesBranch = branchFilter === "All branches" || paper.branch === branchFilter;
      const matchesSemester = semesterFilter === "All semesters" || paper.semester === semesterFilter;
      const matchesExam = examFilter === "All exam types" || paper.examType === examFilter;
      const matchesYear = yearFilter === "All years" || paper.year === yearFilter;

      return matchesSearch && matchesBranch && matchesSemester && matchesExam && matchesYear;
    });

    return result.sort((a, b) => {
      if (sortBy === "Newest") return Number(b.year) - Number(a.year);
      if (sortBy === "Most liked") return b.likes - a.likes;
      if (sortBy === "A to Z") return a.subject.localeCompare(b.subject);
      return b.downloadCount - a.downloadCount;
    });
  }, [approvedPapers, branchFilter, examFilter, query, semesterFilter, sortBy, yearFilter]);

  const suggestions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return searchExamples.slice(0, 4);

    const paperSuggestions = approvedPapers
      .flatMap((paper) => [
        `${paper.courseCode} ${paper.examType} ${paper.year}`,
        `${paper.subject} ${paper.branch}`,
        `${paper.courseCode} Semester ${paper.semester}`
      ])
      .filter((item) => item.toLowerCase().includes(normalizedQuery));

    return Array.from(new Set([...paperSuggestions, ...searchExamples])).slice(0, 5);
  }, [approvedPapers, query]);

  const gpaSummary = useMemo(() => {
    return gpaCourses.reduce(
      (summary, course) => {
        const credits = Number(course.credits);
        if (!Number.isFinite(credits) || credits <= 0) return summary;

        return {
          credits: summary.credits + credits,
          gradePoints: summary.gradePoints + credits * gradePoints[course.grade]
        };
      },
      { credits: 0, gradePoints: 0 }
    );
  }, [gpaCourses]);

  const cgpaSummary = useMemo(() => {
    return semesterGpas.reduce(
      (summary, semester) => {
        const credits = Number(semester.credits);
        const gpa = Number(semester.gpa);
        if (!Number.isFinite(credits) || !Number.isFinite(gpa) || credits <= 0 || gpa < 0) return summary;

        return {
          credits: summary.credits + credits,
          weightedGpa: summary.weightedGpa + credits * Math.min(gpa, 10)
        };
      },
      { credits: 0, weightedGpa: 0 }
    );
  }, [semesterGpas]);

  const currentGpa = gpaSummary.credits > 0 ? gpaSummary.gradePoints / gpaSummary.credits : 0;
  const currentCgpa = cgpaSummary.credits > 0 ? cgpaSummary.weightedGpa / cgpaSummary.credits : 0;
  const totalDownloads = papers.reduce((total, paper) => total + paper.downloadCount, 0);
  const totalComments = papers.reduce((total, paper) => total + paper.comments.length, 0);

  const themeVars = {
    "--hub-bg": isDark ? "#07111f" : "#f4f7fb",
    "--hub-band": isDark ? "#0b1628" : "#eaf0f8",
    "--hub-panel": isDark ? "rgba(255,255,255,0.075)" : "#ffffff",
    "--hub-panel-strong": isDark ? "rgba(255,255,255,0.11)" : "#f8fbff",
    "--hub-text": isDark ? "#f8fafc" : "#0f172a",
    "--hub-muted": isDark ? "#a8b3c7" : "#5f6f86",
    "--hub-soft": isDark ? "rgba(255,255,255,0.08)" : "#eef3f9",
    "--hub-border": isDark ? "rgba(255,255,255,0.13)" : "#dce5ef",
    "--hub-hero": isDark ? "rgba(6,16,31,0.84)" : "rgba(7,17,31,0.66)"
  } as CSSProperties;

  function showView(view: View) {
    setActiveView(view);
    if (view === "viewer") setViewerPage(1);
  }

  function openPaper(paper: QuestionPaper) {
    setSelectedPaperId(paper.id);
    setViewerPage(1);
    setActiveView("viewer");
  }

  function updateUpload(field: keyof UploadForm, value: string) {
    setUploadForm((current) => ({ ...current, [field]: value }));
  }

  function toggleTheme() {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }

  function toggleLike(id: string) {
    const hasLiked = likedPaperIds.includes(id);
    setLikedPaperIds((current) => (hasLiked ? current.filter((paperId) => paperId !== id) : [...current, id]));
    setPapers((current) =>
      current.map((paper) =>
        paper.id === id ? { ...paper, likes: Math.max(0, paper.likes + (hasLiked ? -1 : 1)) } : paper
      )
    );
  }

  function toggleSaved(id: string) {
    const hasSaved = savedPaperIds.includes(id);
    setSavedPaperIds((current) => (hasSaved ? current.filter((paperId) => paperId !== id) : [...current, id]));
    setPapers((current) =>
      current.map((paper) =>
        paper.id === id ? { ...paper, bookmarks: Math.max(0, paper.bookmarks + (hasSaved ? -1 : 1)) } : paper
      )
    );
    toast.success(hasSaved ? "Removed from bookmarks." : "Paper bookmarked.");
  }

  function reportPaper(id: string) {
    if (reportedPaperIds.includes(id)) {
      toast.info("This paper is already in the takedown review queue.");
      return;
    }

    setReportedPaperIds((current) => [...current, id]);
    toast.success("Report sent to admins for takedown review.");
  }

  function downloadPaper(paper: QuestionPaper) {
    setPapers((current) =>
      current.map((item) => (item.id === paper.id ? { ...item, downloadCount: item.downloadCount + 1 } : item))
    );

    if (paper.fileUrl) {
      const anchor = document.createElement("a");
      anchor.href = paper.fileUrl;
      anchor.download = paper.fileName ?? `${paper.courseCode}-${paper.examType}-${paper.year}`;
      anchor.click();
      return;
    }

    toast.success("Sample paper download counted. Connect Supabase Storage or Cloudinary for real files.");
  }

  async function sharePaper(paper: QuestionPaper) {
    const shareText = `${paper.courseCode} ${paper.examType} ${paper.year} - VIT Bhopal PYQ Hub`;

    try {
      if (navigator.share) {
        await navigator.share({ title: paper.title, text: shareText, url: window.location.href });
        return;
      }

      await navigator.clipboard.writeText(`${shareText} ${window.location.href}`);
      toast.success("Share link copied.");
    } catch {
      toast.info("Share cancelled.");
    }
  }

  function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const subject = uploadForm.subject.trim();
    const courseCode = uploadForm.courseCode.trim().toUpperCase();

    if (!subject || !courseCode) {
      toast.error("Add subject name and course code before submitting.");
      return;
    }

    if (!selectedFile) {
      toast.error("Attach a PDF, JPG, or PNG question paper.");
      return;
    }

    const allowedTypes = ["application/pdf", "image/jpeg", "image/png"];
    const allowedExtensions = [".pdf", ".jpg", ".jpeg", ".png"];
    const lowerName = selectedFile.name.toLowerCase();
    const isAllowed =
      allowedTypes.includes(selectedFile.type) || allowedExtensions.some((extension) => lowerName.endsWith(extension));

    if (!isAllowed) {
      toast.error("Only PDF, JPG, and PNG files are accepted.");
      return;
    }

    const duplicate = papers.some(
      (paper) =>
        paper.subject.toLowerCase() === subject.toLowerCase() &&
        paper.courseCode.toLowerCase() === courseCode.toLowerCase() &&
        paper.branch === uploadForm.branch &&
        paper.semester === uploadForm.semester &&
        paper.examType === uploadForm.examType &&
        paper.year === uploadForm.year
    );

    if (duplicate) {
      toast.error("A matching VIT Bhopal paper already exists or is awaiting approval.");
      return;
    }

    const uploadedPaper: QuestionPaper = {
      id: `paper-${Date.now()}`,
      subject,
      courseCode,
      title: `${subject} ${uploadForm.examType} Paper`,
      branch: uploadForm.branch,
      semester: uploadForm.semester,
      examType: uploadForm.examType,
      year: uploadForm.year,
      faculty: uploadForm.faculty.trim() || "Faculty not listed",
      uploaderName: openContributor.name,
      uploaderBranch: openContributor.branch,
      uploadDate: "Just now",
      downloadCount: 0,
      likes: 0,
      bookmarks: 0,
      pages: Math.max(1, Math.round(selectedFile.size / 260000)),
      status: "Pending approval",
      fileKind: selectedFile.type.includes("pdf") || lowerName.endsWith(".pdf") ? "PDF" : "Image",
      badge: "Community contribution",
      tags: ["VIT Bhopal", "Student upload", uploadForm.examType],
      comments: ["Submitted for admin approval."],
      fileName: selectedFile.name,
      fileUrl: URL.createObjectURL(selectedFile)
    };

    setPapers((current) => [uploadedPaper, ...current]);
    setSelectedPaperId(uploadedPaper.id);
    setUploadForm(defaultUploadForm);
    setSelectedFile(null);
    setFileInputKey((current) => current + 1);
    toast.success("Paper submitted for admin approval.");
    setActiveView("admin");
  }

  function approvePaper(id: string) {
    setPapers((current) =>
      current.map((paper) =>
        paper.id === id
          ? {
              ...paper,
              status: "Approved",
              badge: paper.badge === "Awaiting review" ? "Community contribution" : paper.badge,
              tags: Array.from(new Set([...paper.tags.filter((tag) => tag !== "Pending"), "Approved"]))
            }
          : paper
      )
    );
    toast.success("Paper approved and published.");
  }

  function rejectPaper(id: string) {
    setPapers((current) => current.map((paper) => (paper.id === id ? { ...paper, status: "Rejected" } : paper)));
    toast.success("Paper rejected.");
  }

  function addComment() {
    const comment = commentDraft.trim();
    if (!comment) return;

    setPapers((current) =>
      current.map((paper) =>
        paper.id === selectedPaper.id ? { ...paper, comments: [`Student note: ${comment}`, ...paper.comments] } : paper
      )
    );
    setCommentDraft("");
  }

  function updateGpaCourse(id: number, field: keyof Omit<GpaCourse, "id">, value: string) {
    setGpaCourses((current) => current.map((course) => (course.id === id ? { ...course, [field]: value } : course)));
  }

  function addGpaCourse() {
    setGpaCourses((current) => [
      ...current,
      { id: Date.now(), credits: "3", grade: "A" }
    ]);
  }

  function removeGpaCourse(id: number) {
    setGpaCourses((current) => {
      if (current.length === 1) return [{ id, credits: "", grade: "A" }];
      return current.filter((course) => course.id !== id);
    });
  }

  function updateSemesterGpa(id: number, field: keyof Omit<SemesterGpa, "id">, value: string) {
    setSemesterGpas((current) =>
      current.map((semester) => (semester.id === id ? { ...semester, [field]: value } : semester))
    );
  }

  function addSemesterGpa() {
    setSemesterGpas((current) => [
      ...current,
      { id: Date.now(), semester: `Semester ${current.length + 1}`, gpa: "8.50", credits: "22" }
    ]);
  }

  function removeSemesterGpa(id: number) {
    setSemesterGpas((current) => {
      if (current.length === 1) return [{ id, semester: "Semester 1", gpa: "", credits: "" }];
      return current.filter((semester) => semester.id !== id);
    });
  }

  function unlockAdmin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (adminEmail.trim().toLowerCase() !== configuredAdminEmail) {
      setIsAdminUnlocked(false);
      toast.error("Only the configured admin Gmail can open this panel.");
      return;
    }

    setIsAdminUnlocked(true);
    toast.success("Admin panel unlocked.");
  }

  function exportResultAsPdf() {
    toast.success("Opening print dialog. Choose Save as PDF to export the GPA report.");
    setTimeout(() => window.print(), 250);
  }

  function requestPaper() {
    setActiveView("upload");
    toast.info("Request logged. You can add details or upload the paper when available.");
  }

  const relatedPapers = approvedPapers
    .filter((paper) => paper.id !== selectedPaper.id && (paper.subject === selectedPaper.subject || paper.branch === selectedPaper.branch))
    .slice(0, 3);

  return (
    <main
      className="min-h-screen bg-[var(--hub-bg)] text-[var(--hub-text)] transition-colors duration-300"
      style={themeVars}
    >
      <Header activeView={activeView} isDark={isDark} onNavigate={showView} onThemeToggle={toggleTheme} />

      {activeView === "home" ? (
        <HomeView
          papers={papers}
          subjects={subjects}
          query={query}
          setQuery={setQuery}
          suggestions={suggestions}
          totalDownloads={totalDownloads}
          onNavigate={showView}
          onSuggestion={(value) => {
            setQuery(value);
            setActiveView("library");
          }}
        />
      ) : null}

      {activeView === "library" ? (
        <LibraryView
          papers={filteredPapers}
          query={query}
          setQuery={setQuery}
          suggestions={suggestions}
          branchFilter={branchFilter}
          setBranchFilter={setBranchFilter}
          semesterFilter={semesterFilter}
          setSemesterFilter={setSemesterFilter}
          examFilter={examFilter}
          setExamFilter={setExamFilter}
          yearFilter={yearFilter}
          setYearFilter={setYearFilter}
          sortBy={sortBy}
          setSortBy={setSortBy}
          onOpen={openPaper}
          onDownload={downloadPaper}
          onLike={toggleLike}
          onSave={toggleSaved}
          onReport={reportPaper}
          onRequest={requestPaper}
          likedPaperIds={likedPaperIds}
          savedPaperIds={savedPaperIds}
        />
      ) : null}

      {activeView === "viewer" ? (
        <ViewerView
          paper={selectedPaper}
          relatedPapers={relatedPapers}
          page={viewerPage}
          zoom={viewerZoom}
          isFullscreen={isFullscreen}
          commentDraft={commentDraft}
          setPage={setViewerPage}
          setZoom={setViewerZoom}
          setIsFullscreen={setIsFullscreen}
          setCommentDraft={setCommentDraft}
          onComment={addComment}
          onDownload={downloadPaper}
          onShare={sharePaper}
          onReport={reportPaper}
          onOpen={openPaper}
        />
      ) : null}

      {activeView === "upload" ? (
        <UploadView
          uploadForm={uploadForm}
          selectedFile={selectedFile}
          fileInputKey={fileInputKey}
          onChange={updateUpload}
          onFileChange={setSelectedFile}
          onSubmit={handleUpload}
        />
      ) : null}

      {activeView === "calculator" ? (
        <CalculatorView
          courses={gpaCourses}
          semesterGpas={semesterGpas}
          gpa={currentGpa}
          cgpa={currentCgpa}
          gpaSummary={gpaSummary}
          cgpaSummary={cgpaSummary}
          onCourseChange={updateGpaCourse}
          onAddCourse={addGpaCourse}
          onRemoveCourse={removeGpaCourse}
          onSemesterChange={updateSemesterGpa}
          onAddSemester={addSemesterGpa}
          onRemoveSemester={removeSemesterGpa}
          onExport={exportResultAsPdf}
        />
      ) : null}

      {activeView === "admin" ? (
        <AdminView
          papers={papers}
          pendingPapers={pendingPapers}
          reportedCount={reportedPaperIds.length}
          totalDownloads={totalDownloads}
          adminEmail={adminEmail}
          isAdminUnlocked={isAdminUnlocked}
          configuredAdminEmail={configuredAdminEmail}
          onAdminEmailChange={setAdminEmail}
          onUnlock={unlockAdmin}
          onApprove={approvePaper}
          onReject={rejectPaper}
        />
      ) : null}

      <section className="border-t border-[var(--hub-border)] bg-[var(--hub-panel)] px-4 py-5 backdrop-blur-xl sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 text-sm text-[var(--hub-muted)] md:flex-row md:items-center md:justify-between">
          <p>
            This is an unofficial student-made academic resource platform and is not officially affiliated with VIT
            Bhopal University.
          </p>
          <div className="flex flex-wrap gap-2">
            {["VIT Bhopal only", "No paid copyrighted material", "Report and takedown ready"].map((item) => (
              <span key={item} className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-soft)] px-3 py-1">
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function Header({
  activeView,
  isDark,
  onNavigate,
  onThemeToggle
}: {
  activeView: View;
  isDark: boolean;
  onNavigate: (view: View) => void;
  onThemeToggle: () => void;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--hub-border)] bg-[var(--hub-bg)]/88 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={() => onNavigate("home")} className="flex min-w-0 items-center gap-3 text-left">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[8px] bg-[#2742d8] text-white shadow-lg shadow-blue-900/20">
              <Library className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-base font-bold">VIT Bhopal PYQ Hub</span>
              <span className="block truncate text-xs font-semibold text-[var(--hub-muted)]">Campus-only academic archive</span>
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onThemeToggle}
              className="flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] text-[var(--hub-text)] transition hover:-translate-y-0.5 hover:bg-[var(--hub-panel-strong)]"
              aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
              title={isDark ? "Light mode" : "Dark mode"}
            >
              {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
            </button>
            <Button
              type="button"
              variant="primary"
              className="hidden h-10 bg-[#ffffff] px-4 text-[#0f172a] hover:bg-white/90 sm:inline-flex"
              onClick={() => onNavigate("upload")}
            >
              <UploadCloud className="h-4 w-4" aria-hidden="true" />
              Upload Paper
            </Button>
          </div>
        </div>

        <nav className="flex gap-2 overflow-x-auto pb-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={cn(
                  "flex h-10 shrink-0 items-center gap-2 rounded-[8px] border px-3 text-sm font-semibold transition",
                  isActive
                    ? "border-[#7dd3fc]/70 bg-[#2742d8] text-white shadow-lg shadow-blue-950/20"
                    : "border-[var(--hub-border)] bg-[var(--hub-panel)] text-[var(--hub-muted)] hover:-translate-y-0.5 hover:bg-[var(--hub-panel-strong)] hover:text-[var(--hub-text)]"
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

function HomeView({
  papers,
  subjects,
  query,
  setQuery,
  suggestions,
  totalDownloads,
  onNavigate,
  onSuggestion
}: {
  papers: QuestionPaper[];
  subjects: string[];
  query: string;
  setQuery: (value: string) => void;
  suggestions: string[];
  totalDownloads: number;
  onNavigate: (view: View) => void;
  onSuggestion: (value: string) => void;
}) {
  const approvedCount = papers.filter((paper) => paper.status === "Approved").length;

  return (
    <>
      <section className="relative overflow-hidden border-b border-[var(--hub-border)]">
        <div className="absolute inset-0">
          <Image
            src="/papers/question-papers-banner.png"
            alt="Stacked university question papers on a library study desk"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-[var(--hub-hero)]" />
          <div className="absolute inset-0 bg-gradient-to-br from-[#0b2c74]/70 via-[#512da8]/35 to-[#0f766e]/45" />
        </div>

        <div className="relative mx-auto flex min-h-[620px] max-w-7xl flex-col justify-center px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-[8px] border border-white/20 bg-white/12 px-3 py-2 text-sm font-semibold text-white backdrop-blur-xl">
              <ShieldCheck className="h-4 w-4 text-[#7dd3fc]" aria-hidden="true" />
              Verified for VIT Bhopal students
            </div>
            <h1 className="mt-6 max-w-4xl text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              Find VIT Bhopal Previous Year Papers in Seconds
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-white/82">
              Upload, explore, and prepare smarter with campus-specific PYQs.
            </p>

            <div className="mt-8 max-w-3xl">
              <div className="flex flex-col gap-3 rounded-[8px] border border-white/18 bg-white/14 p-2 backdrop-blur-2xl sm:flex-row">
                <label className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/60" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Subject, course code, semester, branch, exam type, or faculty"
                    className="h-12 border-white/12 bg-white/12 pl-12 text-white placeholder:text-white/50 focus:border-white/50 focus:bg-white/16"
                  />
                </label>
                <Button
                  type="button"
                  variant="primary"
                  className="h-12 bg-white px-5 text-[#0f172a] hover:bg-white/90"
                  onClick={() => onNavigate("library")}
                >
                  <FileSearch className="h-4 w-4" aria-hidden="true" />
                  Explore Papers
                </Button>
                <Button
                  type="button"
                  variant="glass"
                  className="h-12 border-white/20 bg-[#22c55e] px-5 text-white hover:bg-[#16a34a]"
                  onClick={() => onNavigate("upload")}
                >
                  <UploadCloud className="h-4 w-4" aria-hidden="true" />
                  Upload Paper
                </Button>
              </div>

              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {suggestions.slice(0, 4).map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => onSuggestion(suggestion)}
                    className="shrink-0 rounded-[8px] border border-white/16 bg-white/10 px-3 py-2 text-xs font-semibold text-white/80 backdrop-blur transition hover:bg-white/16 hover:text-white"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={FileText} label="Total Papers" value={`${papers.length}`} tone="blue" />
            <StatCard icon={BookOpen} label="Total Subjects" value={`${subjects.length}`} tone="teal" />
            <StatCard icon={Users} label="Active Students" value="1.8K" tone="amber" />
            <StatCard icon={Download} label="Downloads" value={formatCompact(totalDownloads)} tone="rose" />
          </div>
        </div>
      </section>

      <section className="bg-[var(--hub-bg)] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-5 shadow-xl shadow-slate-950/10 backdrop-blur-xl">
            <SectionEyebrow icon={Sparkles} label="Campus dashboard" />
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <MiniMetric label="Approved papers" value={approvedCount.toString()} />
              <MiniMetric label="Pending approvals" value={papers.filter((paper) => paper.status === "Pending approval").length.toString()} />
              <MiniMetric label="Comments and notes" value={papers.reduce((total, paper) => total + paper.comments.length, 0).toString()} />
            </div>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              {["Search PYQs", "Preview papers", "Calculate GPA"].map((label, index) => {
                const icons = [Search, Eye, Calculator];
                const Icon = icons[index];

                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => onNavigate(index === 0 ? "library" : index === 1 ? "viewer" : "calculator")}
                    className="group rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-soft)] p-4 text-left transition hover:-translate-y-1 hover:border-[#7dd3fc]/60"
                  >
                    <Icon className="h-5 w-5 text-[#38bdf8]" aria-hidden="true" />
                    <p className="mt-3 font-bold">{label}</p>
                    <p className="mt-1 text-sm text-[var(--hub-muted)]">
                      {index === 0
                        ? "Filter by branch, semester, year, faculty, and exam type."
                        : index === 1
                          ? "Open PDFs and images with page controls."
                          : "Use VIT's 10-point grade scale."}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <CommunityPanel />
        </div>
      </section>
    </>
  );
}

function LibraryView({
  papers,
  query,
  setQuery,
  suggestions,
  branchFilter,
  setBranchFilter,
  semesterFilter,
  setSemesterFilter,
  examFilter,
  setExamFilter,
  yearFilter,
  setYearFilter,
  sortBy,
  setSortBy,
  onOpen,
  onDownload,
  onLike,
  onSave,
  onReport,
  onRequest,
  likedPaperIds,
  savedPaperIds
}: {
  papers: QuestionPaper[];
  query: string;
  setQuery: (value: string) => void;
  suggestions: string[];
  branchFilter: string;
  setBranchFilter: (value: string) => void;
  semesterFilter: string;
  setSemesterFilter: (value: string) => void;
  examFilter: string;
  setExamFilter: (value: string) => void;
  yearFilter: string;
  setYearFilter: (value: string) => void;
  sortBy: string;
  setSortBy: (value: string) => void;
  onOpen: (paper: QuestionPaper) => void;
  onDownload: (paper: QuestionPaper) => void;
  onLike: (id: string) => void;
  onSave: (id: string) => void;
  onReport: (id: string) => void;
  onRequest: () => void;
  likedPaperIds: string[];
  savedPaperIds: string[];
}) {
  return (
    <section className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-5">
        <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-4 shadow-xl shadow-slate-950/10 backdrop-blur-xl">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <SectionEyebrow icon={Filter} label="PYQ Library" />
              <h2 className="mt-2 text-3xl font-bold">Search, filter, and sort campus papers</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--hub-muted)]">
                Results include approved VIT Bhopal uploads only.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-soft)] px-3 py-2 text-sm font-semibold text-[var(--hub-muted)]">
              <ShieldCheck className="h-4 w-4 text-[#22c55e]" aria-hidden="true" />
              Student and admin moderated
            </div>
          </div>

          <div className="mt-5 grid gap-3 xl:grid-cols-[minmax(0,1.3fr)_repeat(5,minmax(130px,1fr))]">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--hub-muted)]" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Try CSE1001 FAT 2024 or Digital Literacy"
                className="border-[var(--hub-border)] bg-[var(--hub-soft)] pl-10 text-[var(--hub-text)] placeholder:text-[var(--hub-muted)] focus:border-[#38bdf8]"
              />
            </label>
            <SelectControl value={branchFilter} onChange={setBranchFilter} options={["All branches", ...branches]} />
            <SelectControl
              value={semesterFilter}
              onChange={setSemesterFilter}
              options={["All semesters", ...semesters.map((semester) => `Semester ${semester}`)]}
              valueMap={(value) => (value === "All semesters" ? value : value.replace("Semester ", ""))}
            />
            <SelectControl value={examFilter} onChange={setExamFilter} options={["All exam types", ...examTypes]} />
            <SelectControl value={yearFilter} onChange={setYearFilter} options={["All years", ...years]} />
            <SelectControl value={sortBy} onChange={setSortBy} options={["Most downloaded", "Newest", "Most liked", "A to Z"]} />
          </div>

          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setQuery(suggestion)}
                className="shrink-0 rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-soft)] px-3 py-2 text-xs font-semibold text-[var(--hub-muted)] transition hover:text-[var(--hub-text)]"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="grid gap-3 lg:content-start">
            <SideMetric icon={Library} label="Results" value={papers.length.toString()} />
            <SideMetric icon={Download} label="Downloads tracked" value={formatCompact(papers.reduce((total, paper) => total + paper.downloadCount, 0))} />
            <SideMetric icon={MessageSquare} label="Paper notes" value={papers.reduce((total, paper) => total + paper.comments.length, 0).toString()} />
            <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-4 backdrop-blur-xl">
              <p className="text-sm font-bold">Example searches</p>
              <div className="mt-3 grid gap-2">
                {searchExamples.slice(0, 4).map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => setQuery(example)}
                    className="rounded-[8px] bg-[var(--hub-soft)] px-3 py-2 text-left text-sm text-[var(--hub-muted)] transition hover:text-[var(--hub-text)]"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <div className="grid gap-3">
            {papers.map((paper) => (
              <PaperCard
                key={paper.id}
                paper={paper}
                isLiked={likedPaperIds.includes(paper.id)}
                isSaved={savedPaperIds.includes(paper.id)}
                onOpen={() => onOpen(paper)}
                onDownload={() => onDownload(paper)}
                onLike={() => onLike(paper.id)}
                onSave={() => onSave(paper.id)}
                onReport={() => onReport(paper.id)}
              />
            ))}

            {papers.length === 0 ? (
              <div className="rounded-[8px] border border-dashed border-[var(--hub-border)] bg-[var(--hub-panel)] p-8 text-center">
                <FileSearch className="mx-auto h-10 w-10 text-[#38bdf8]" aria-hidden="true" />
                <h3 className="mt-3 text-xl font-bold">No result found</h3>
                <p className="mt-2 text-sm text-[var(--hub-muted)]">Request this paper so contributors know what to upload next.</p>
                <Button
                  type="button"
                  variant="primary"
                  className="mt-4 bg-[#2742d8] text-white hover:bg-[#1e32b8]"
                  onClick={onRequest}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Request this paper
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function ViewerView({
  paper,
  relatedPapers,
  page,
  zoom,
  isFullscreen,
  commentDraft,
  setPage,
  setZoom,
  setIsFullscreen,
  setCommentDraft,
  onComment,
  onDownload,
  onShare,
  onReport,
  onOpen
}: {
  paper: QuestionPaper;
  relatedPapers: QuestionPaper[];
  page: number;
  zoom: number;
  isFullscreen: boolean;
  commentDraft: string;
  setPage: (value: number) => void;
  setZoom: (value: number) => void;
  setIsFullscreen: (value: boolean) => void;
  setCommentDraft: (value: string) => void;
  onComment: () => void;
  onDownload: (paper: QuestionPaper) => void;
  onShare: (paper: QuestionPaper) => void;
  onReport: (id: string) => void;
  onOpen: (paper: QuestionPaper) => void;
}) {
  const nextPage = Math.min(paper.pages, page + 1);
  const previousPage = Math.max(1, page - 1);

  return (
    <section
      className={cn(
        "px-4 py-6 sm:px-6 lg:px-8",
        isFullscreen && "fixed inset-0 z-50 overflow-auto bg-[var(--hub-bg)]"
      )}
    >
      <div className="mx-auto grid max-w-7xl gap-5">
        <div className="flex flex-col justify-between gap-4 rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-4 backdrop-blur-xl lg:flex-row lg:items-center">
          <div>
            <SectionEyebrow icon={Eye} label="Paper Viewer" />
            <h2 className="mt-2 text-2xl font-bold">{paper.title}</h2>
            <p className="mt-1 text-sm text-[var(--hub-muted)]">
              {paper.courseCode} - {paper.branch} - Semester {paper.semester} - {paper.examType} {paper.year}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <IconButton title="Previous page" onClick={() => setPage(previousPage)} icon={ChevronLeft} />
            <span className="flex h-10 items-center rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-soft)] px-3 text-sm font-bold">
              {page}/{paper.pages}
            </span>
            <IconButton title="Next page" onClick={() => setPage(nextPage)} icon={ChevronRight} />
            <IconButton title="Zoom out" onClick={() => setZoom(Math.max(80, zoom - 10))} icon={ZoomOut} />
            <span className="flex h-10 items-center rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-soft)] px-3 text-sm font-bold">
              {zoom}%
            </span>
            <IconButton title="Zoom in" onClick={() => setZoom(Math.min(140, zoom + 10))} icon={ZoomIn} />
            <IconButton title="Fullscreen" onClick={() => setIsFullscreen(!isFullscreen)} icon={isFullscreen ? X : Maximize2} />
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="overflow-hidden rounded-[8px] border border-[var(--hub-border)] bg-[#111827] p-3 shadow-2xl shadow-slate-950/25">
            <div className="min-h-[620px] overflow-auto rounded-[8px] bg-[#e7edf6] p-4">
              <div className="mx-auto transition-all duration-300" style={{ width: `${zoom}%`, maxWidth: "940px" }}>
                {paper.fileUrl && paper.fileKind === "Image" ? (
                  <img
                    src={paper.fileUrl}
                    alt={`${paper.title} preview`}
                    className="min-h-[520px] w-full rounded-[8px] border border-slate-300 bg-white object-contain shadow-xl"
                  />
                ) : paper.fileUrl && paper.fileKind === "PDF" ? (
                  <iframe
                    title={`${paper.title} PDF preview`}
                    src={paper.fileUrl}
                    className="h-[720px] w-full rounded-[8px] border border-slate-300 bg-white shadow-xl"
                  />
                ) : (
                  <MockPaperPage paper={paper} page={page} />
                )}
              </div>
            </div>
          </div>

          <aside className="grid gap-4 xl:content-start">
            <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-4 backdrop-blur-xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold">{paper.subject}</p>
                  <p className="mt-1 text-sm text-[var(--hub-muted)]">
                    Uploaded by {paper.uploaderName} on {paper.uploadDate}
                  </p>
                </div>
                <StatusBadge status={paper.status} />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2">
                <MiniMetric label="Downloads" value={formatCompact(paper.downloadCount)} />
                <MiniMetric label="Likes" value={paper.likes.toString()} />
                <MiniMetric label="Pages" value={paper.pages.toString()} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button type="button" variant="primary" className="bg-[#2742d8] text-white hover:bg-[#1e32b8]" onClick={() => onDownload(paper)}>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download
                </Button>
                <Button type="button" variant="glass" className="border-[var(--hub-border)] bg-[var(--hub-soft)] text-[var(--hub-text)]" onClick={() => onShare(paper)}>
                  <Share2 className="h-4 w-4" aria-hidden="true" />
                  Share
                </Button>
                <Button type="button" variant="glass" className="border-[var(--hub-border)] bg-[var(--hub-soft)] text-[var(--hub-text)]" onClick={() => onReport(paper.id)}>
                  <Flag className="h-4 w-4" aria-hidden="true" />
                  Report
                </Button>
                <Button type="button" variant="glass" className="border-[var(--hub-border)] bg-[var(--hub-soft)] text-[var(--hub-text)]">
                  <Paperclip className="h-4 w-4" aria-hidden="true" />
                  Related
                </Button>
              </div>
            </div>

            <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-4 backdrop-blur-xl">
              <p className="font-bold">Comments and notes</p>
              <div className="mt-3 grid gap-2">
                {paper.comments.slice(0, 4).map((comment, index) => (
                  <p key={`${comment}-${index}`} className="rounded-[8px] bg-[var(--hub-soft)] px-3 py-2 text-sm text-[var(--hub-muted)]">
                    {comment}
                  </p>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <Input
                  value={commentDraft}
                  onChange={(event) => setCommentDraft(event.target.value)}
                  placeholder="Add a short note"
                  className="border-[var(--hub-border)] bg-[var(--hub-soft)] text-[var(--hub-text)]"
                />
                <IconButton title="Post note" onClick={onComment} icon={Send} />
              </div>
            </div>

            <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-4 backdrop-blur-xl">
              <p className="font-bold">Related papers</p>
              <div className="mt-3 grid gap-2">
                {relatedPapers.map((related) => (
                  <button
                    key={related.id}
                    type="button"
                    onClick={() => onOpen(related)}
                    className="rounded-[8px] bg-[var(--hub-soft)] p-3 text-left transition hover:-translate-y-0.5"
                  >
                    <p className="font-semibold">{related.courseCode} {related.examType}</p>
                    <p className="mt-1 text-sm text-[var(--hub-muted)]">
                      {related.subject} - {related.year}
                    </p>
                  </button>
                ))}
                {relatedPapers.length === 0 ? <p className="text-sm text-[var(--hub-muted)]">No related papers yet.</p> : null}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function UploadView({
  uploadForm,
  selectedFile,
  fileInputKey,
  onChange,
  onFileChange,
  onSubmit
}: {
  uploadForm: UploadForm;
  selectedFile: File | null;
  fileInputKey: number;
  onChange: (field: keyof UploadForm, value: string) => void;
  onFileChange: (file: File | null) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <section className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(360px,0.55fr)]">
        <form onSubmit={onSubmit} className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-5 shadow-xl shadow-slate-950/10 backdrop-blur-xl">
          <SectionEyebrow icon={UploadCloud} label="Upload Paper System" />
          <h2 className="mt-2 text-3xl font-bold">Submit a VIT Bhopal PYQ for review</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--hub-muted)]">
            Public visibility starts only after admin approval.
          </p>

          <div className="mt-6 grid gap-4">
            <FieldLabel label="Subject name">
              <Input
                value={uploadForm.subject}
                onChange={(event) => onChange("subject", event.target.value)}
                placeholder="Data Structures and Algorithms"
                className="border-[var(--hub-border)] bg-[var(--hub-soft)] text-[var(--hub-text)] placeholder:text-[var(--hub-muted)]"
              />
            </FieldLabel>

            <div className="grid gap-4 md:grid-cols-2">
              <FieldLabel label="Course code">
                <Input
                  value={uploadForm.courseCode}
                  onChange={(event) => onChange("courseCode", event.target.value)}
                  placeholder="CSE2001"
                  className="border-[var(--hub-border)] bg-[var(--hub-soft)] text-[var(--hub-text)] placeholder:text-[var(--hub-muted)]"
                />
              </FieldLabel>
              <FieldLabel label="Faculty name, optional">
                <Input
                  value={uploadForm.faculty}
                  onChange={(event) => onChange("faculty", event.target.value)}
                  placeholder="Dr. Faculty Name"
                  className="border-[var(--hub-border)] bg-[var(--hub-soft)] text-[var(--hub-text)] placeholder:text-[var(--hub-muted)]"
                />
              </FieldLabel>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <FieldLabel label="Branch">
                <SelectControl value={uploadForm.branch} onChange={(value) => onChange("branch", value)} options={branches} />
              </FieldLabel>
              <FieldLabel label="Semester">
                <SelectControl value={uploadForm.semester} onChange={(value) => onChange("semester", value)} options={semesters.map((semester) => `Semester ${semester}`)} valueMap={(value) => value.replace("Semester ", "")} />
              </FieldLabel>
              <FieldLabel label="Exam type">
                <SelectControl value={uploadForm.examType} onChange={(value) => onChange("examType", value)} options={examTypes} />
              </FieldLabel>
              <FieldLabel label="Year">
                <SelectControl value={uploadForm.year} onChange={(value) => onChange("year", value)} options={years} />
              </FieldLabel>
            </div>

            <label className="flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-[8px] border border-dashed border-[#38bdf8]/60 bg-[var(--hub-soft)] p-5 text-center transition hover:border-[#22c55e]">
              {selectedFile ? <CheckCircle2 className="h-8 w-8 text-[#22c55e]" aria-hidden="true" /> : <FileImage className="h-8 w-8 text-[#38bdf8]" aria-hidden="true" />}
              <span className="mt-3 text-base font-bold">
                {selectedFile ? selectedFile.name : "Attach PDF, JPG, or PNG"}
              </span>
              <span className="mt-1 text-sm text-[var(--hub-muted)]">
                {selectedFile ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB selected` : "Duplicate checks run before the admin queue."}
              </span>
              <input
                key={fileInputKey}
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                className="sr-only"
                onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
              />
            </label>

            <Button type="submit" variant="primary" className="h-12 bg-[#2742d8] text-white hover:bg-[#1e32b8]">
              <UploadCloud className="h-4 w-4" aria-hidden="true" />
              Submit for approval
            </Button>
          </div>
        </form>

        <aside className="grid gap-4 lg:content-start">
          <InfoPanel
            icon={ShieldCheck}
            title="Campus gate"
            text="Only VIT Bhopal question papers are accepted in this student-made archive."
          />
          <InfoPanel
            icon={ShieldAlert}
            title="Content policy"
            text="Paid copyrighted material, restricted answer keys, and private faculty documents are blocked."
          />
          <InfoPanel
            icon={Star}
            title="Contribution badge"
            text="Approved uploads are credited to the open contributor name shown on the paper card."
          />
        </aside>
      </div>
    </section>
  );
}

function CalculatorView({
  courses,
  semesterGpas,
  gpa,
  cgpa,
  gpaSummary,
  cgpaSummary,
  onCourseChange,
  onAddCourse,
  onRemoveCourse,
  onSemesterChange,
  onAddSemester,
  onRemoveSemester,
  onExport
}: {
  courses: GpaCourse[];
  semesterGpas: SemesterGpa[];
  gpa: number;
  cgpa: number;
  gpaSummary: { credits: number; gradePoints: number };
  cgpaSummary: { credits: number; weightedGpa: number };
  onCourseChange: (id: number, field: keyof Omit<GpaCourse, "id">, value: string) => void;
  onAddCourse: () => void;
  onRemoveCourse: (id: number) => void;
  onSemesterChange: (id: number, field: keyof Omit<SemesterGpa, "id">, value: string) => void;
  onAddSemester: () => void;
  onRemoveSemester: (id: number) => void;
  onExport: () => void;
}) {
  return (
    <section className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="grid gap-5">
          <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-5 shadow-xl shadow-slate-950/10 backdrop-blur-xl">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <SectionEyebrow icon={Calculator} label="GPA Calculator" />
              <h2 className="mt-2 text-3xl font-bold">VIT 10-point grade calculator</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--hub-muted)]">
                  Add only credits and grade for each course.
              </p>
            </div>
              <Button type="button" variant="primary" className="bg-[#16a34a] text-white hover:bg-[#15803d]" onClick={onExport}>
                <Download className="h-4 w-4" aria-hidden="true" />
                Export PDF
              </Button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <ResultTile label="GPA" value={gpa.toFixed(2)} />
              <ResultTile label="Credits" value={gpaSummary.credits.toFixed(1)} />
              <ResultTile label="Weighted total" value={gpaSummary.gradePoints.toFixed(1)} />
            </div>

            <div className="mt-5 grid gap-3">
              {courses.map((course) => (
                <div key={course.id} className="grid gap-3 rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-soft)] p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_42px]">
                  <Input
                    value={course.credits}
                    onChange={(event) => onCourseChange(course.id, "credits", event.target.value)}
                    type="number"
                    min="0"
                    step="0.5"
                    inputMode="decimal"
                    placeholder="Credits"
                    className="border-[var(--hub-border)] bg-[var(--hub-panel)] text-[var(--hub-text)] placeholder:text-[var(--hub-muted)]"
                  />
                  <SelectControl
                    value={course.grade}
                    onChange={(value) => onCourseChange(course.id, "grade", value as Grade)}
                    options={gradeScale.map((item) => item.grade)}
                  />
                  <IconButton title="Remove row" onClick={() => onRemoveCourse(course.id)} icon={Trash2} tone="danger" />
                </div>
              ))}
            </div>

            <Button
              type="button"
              variant="glass"
              className="mt-4 border-[var(--hub-border)] bg-[var(--hub-soft)] text-[var(--hub-text)]"
              onClick={onAddCourse}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add subject
            </Button>
          </div>

          <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-5 shadow-xl shadow-slate-950/10 backdrop-blur-xl">
            <SectionEyebrow icon={BarChart3} label="CGPA Calculator" />
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <ResultTile label="CGPA" value={cgpa.toFixed(2)} />
              <ResultTile label="Credits" value={cgpaSummary.credits.toFixed(1)} />
              <ResultTile label="Weighted points" value={cgpaSummary.weightedGpa.toFixed(1)} />
            </div>

            <div className="mt-5 grid gap-3">
              {semesterGpas.map((semester) => (
                <div key={semester.id} className="grid gap-3 rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-soft)] p-3 lg:grid-cols-[minmax(0,1fr)_140px_140px_42px]">
                  <Input
                    value={semester.semester}
                    onChange={(event) => onSemesterChange(semester.id, "semester", event.target.value)}
                    placeholder="Semester"
                    className="border-[var(--hub-border)] bg-[var(--hub-panel)] text-[var(--hub-text)] placeholder:text-[var(--hub-muted)]"
                  />
                  <Input
                    value={semester.gpa}
                    onChange={(event) => onSemesterChange(semester.id, "gpa", event.target.value)}
                    type="number"
                    min="0"
                    max="10"
                    step="0.01"
                    inputMode="decimal"
                    placeholder="GPA"
                    className="border-[var(--hub-border)] bg-[var(--hub-panel)] text-[var(--hub-text)] placeholder:text-[var(--hub-muted)]"
                  />
                  <Input
                    value={semester.credits}
                    onChange={(event) => onSemesterChange(semester.id, "credits", event.target.value)}
                    type="number"
                    min="0"
                    step="0.5"
                    inputMode="decimal"
                    placeholder="Credits"
                    className="border-[var(--hub-border)] bg-[var(--hub-panel)] text-[var(--hub-text)] placeholder:text-[var(--hub-muted)]"
                  />
                  <IconButton title="Remove semester" onClick={() => onRemoveSemester(semester.id)} icon={Trash2} tone="danger" />
                </div>
              ))}
            </div>

            <Button
              type="button"
              variant="glass"
              className="mt-4 border-[var(--hub-border)] bg-[var(--hub-soft)] text-[var(--hub-text)]"
              onClick={onAddSemester}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add semester
            </Button>
          </div>
        </div>

        <aside className="grid gap-4 xl:content-start">
          <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-5 backdrop-blur-xl">
            <p className="font-bold">Formula</p>
            <p className="mt-3 text-sm leading-6 text-[var(--hub-muted)]">
              GPA is calculated from the credits and selected grade in every row. CGPA is semester GPA multiplied by
              semester credits, divided by total completed credits.
            </p>
            <div className="mt-4 grid gap-2">
              {gradeScale.map((item) => (
                <div key={item.grade} className="flex items-center justify-between rounded-[8px] bg-[var(--hub-soft)] px-3 py-2 text-sm">
                  <span className="font-bold">Grade {item.grade}</span>
                  <span className="text-[var(--hub-muted)]">Selectable grade</span>
                </div>
              ))}
            </div>
          </div>
          <InfoPanel icon={Download} title="PDF export" text="The export button opens the browser print sheet with the calculator results ready to save as PDF." />
        </aside>
      </div>
    </section>
  );
}

function AdminView({
  papers,
  pendingPapers,
  reportedCount,
  totalDownloads,
  adminEmail,
  isAdminUnlocked,
  configuredAdminEmail,
  onAdminEmailChange,
  onUnlock,
  onApprove,
  onReject
}: {
  papers: QuestionPaper[];
  pendingPapers: QuestionPaper[];
  reportedCount: number;
  totalDownloads: number;
  adminEmail: string;
  isAdminUnlocked: boolean;
  configuredAdminEmail: string;
  onAdminEmailChange: (value: string) => void;
  onUnlock: (event: FormEvent<HTMLFormElement>) => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}) {
  const mostDownloaded = [...papers].sort((a, b) => b.downloadCount - a.downloadCount).slice(0, 4);
  const recentUploads = papers.slice(0, 5);

  return (
    <section className="px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-5">
        <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-5 shadow-xl shadow-slate-950/10 backdrop-blur-xl">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <SectionEyebrow icon={ShieldCheck} label="Admin Dashboard" />
              <h2 className="mt-2 text-3xl font-bold">Moderation and analytics</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--hub-muted)]">
                Approve uploads, review reports, and monitor campus search demand.
              </p>
            </div>
            <span
              className={cn(
                "rounded-[8px] border px-3 py-2 text-sm font-bold",
                isAdminUnlocked
                  ? "border-[#22c55e]/40 bg-[#22c55e]/12 text-[#22c55e]"
                  : "border-[#f59e0b]/40 bg-[#f59e0b]/12 text-[#f59e0b]"
              )}
            >
              {isAdminUnlocked ? "Admin unlocked" : "Gmail required"}
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <SideMetric icon={FileText} label="Total papers" value={papers.length.toString()} />
            <SideMetric icon={CalendarDays} label="Pending" value={pendingPapers.length.toString()} />
            <SideMetric icon={Flag} label="Reports" value={reportedCount.toString()} />
            <SideMetric icon={Download} label="Downloads" value={formatCompact(totalDownloads)} />
            <SideMetric icon={Users} label="Users" value="1,842" />
          </div>
        </div>

        {!isAdminUnlocked ? (
          <form
            onSubmit={onUnlock}
            className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-5 shadow-xl shadow-slate-950/10 backdrop-blur-xl"
          >
            <SectionEyebrow icon={ShieldCheck} label="Admin Gmail" />
            <h3 className="mt-2 text-2xl font-bold">Unlock admin portal</h3>
            <p className="mt-2 text-sm leading-6 text-[var(--hub-muted)]">
              The website is open for all students, but approval/rejection tools are reserved for your Gmail. Send me
              your Gmail next and I will set it here. Current placeholder: {configuredAdminEmail}
            </p>
            <div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,1fr)_180px]">
              <Input
                value={adminEmail}
                onChange={(event) => onAdminEmailChange(event.target.value)}
                type="email"
                placeholder="yourname@gmail.com"
                className="border-[var(--hub-border)] bg-[var(--hub-soft)] text-[var(--hub-text)] placeholder:text-[var(--hub-muted)]"
              />
              <Button type="submit" variant="primary" className="h-11 bg-[#2742d8] text-white hover:bg-[#1e32b8]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Unlock admin
              </Button>
            </div>
          </form>
        ) : null}

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-5 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-3">
              <p className="font-bold">Pending approvals</p>
              <StatusBadge status="Pending approval" />
            </div>
            <div className="mt-4 grid gap-3">
              {pendingPapers.map((paper) => (
                <div key={paper.id} className="grid gap-3 rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-soft)] p-4 lg:grid-cols-[minmax(0,1fr)_180px] lg:items-center">
                  <div>
                    <p className="font-bold">{paper.title}</p>
                    <p className="mt-1 text-sm text-[var(--hub-muted)]">
                      {paper.courseCode} - {paper.branch} - Semester {paper.semester} - {paper.year}
                    </p>
                    <p className="mt-1 text-xs text-[var(--hub-muted)]">
                      Uploaded by {paper.uploaderName} - Duplicate scan: clear
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      variant="primary"
                      className="bg-[#16a34a] text-white hover:bg-[#15803d]"
                      onClick={() => onApprove(paper.id)}
                      disabled={!isAdminUnlocked}
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Approve
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      className="border-[#ef4444]/50 bg-[#ef4444]/15 text-[#ef4444]"
                      onClick={() => onReject(paper.id)}
                      disabled={!isAdminUnlocked}
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
              {pendingPapers.length === 0 ? (
                <div className="rounded-[8px] border border-dashed border-[var(--hub-border)] p-8 text-center text-[var(--hub-muted)]">
                  No pending uploads.
                </div>
              ) : null}
            </div>
          </div>

          <aside className="grid gap-4 xl:content-start">
            <AnalyticsPanel title="Most searched subjects" items={searchedSubjects} />
            <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-4 backdrop-blur-xl">
              <p className="font-bold">Most downloaded</p>
              <div className="mt-3 grid gap-2">
                {mostDownloaded.map((paper) => (
                  <div key={paper.id} className="rounded-[8px] bg-[var(--hub-soft)] px-3 py-2">
                    <p className="text-sm font-bold">{paper.courseCode} {paper.examType}</p>
                    <p className="text-xs text-[var(--hub-muted)]">{formatCompact(paper.downloadCount)} downloads</p>
                  </div>
                ))}
              </div>
            </div>
            <ManagementPanel />
          </aside>
        </div>

        <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-5 backdrop-blur-xl">
          <p className="font-bold">Recent uploads</p>
          <div className="mt-4 grid gap-2">
            {recentUploads.map((paper) => (
              <div key={paper.id} className="grid gap-2 rounded-[8px] bg-[var(--hub-soft)] px-3 py-3 md:grid-cols-[1fr_150px_130px_130px] md:items-center">
                <p className="font-semibold">{paper.title}</p>
                <p className="text-sm text-[var(--hub-muted)]">{paper.courseCode}</p>
                <p className="text-sm text-[var(--hub-muted)]">{paper.uploadDate}</p>
                <StatusBadge status={paper.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function PaperCard({
  paper,
  isLiked,
  isSaved,
  onOpen,
  onDownload,
  onLike,
  onSave,
  onReport
}: {
  paper: QuestionPaper;
  isLiked: boolean;
  isSaved: boolean;
  onOpen: () => void;
  onDownload: () => void;
  onLike: () => void;
  onSave: () => void;
  onReport: () => void;
}) {
  return (
    <article className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-4 shadow-xl shadow-slate-950/10 backdrop-blur-xl transition hover:-translate-y-1 hover:border-[#7dd3fc]/60">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={paper.status} />
            <span className="rounded-[8px] bg-[#2742d8]/15 px-2.5 py-1 text-xs font-bold text-[#60a5fa]">{paper.examType}</span>
            <span className="rounded-[8px] bg-[#16a34a]/15 px-2.5 py-1 text-xs font-bold text-[#22c55e]">{paper.fileKind}</span>
            <span className="rounded-[8px] bg-[#f59e0b]/15 px-2.5 py-1 text-xs font-bold text-[#f59e0b]">{paper.badge}</span>
          </div>

          <button type="button" onClick={onOpen} className="mt-3 block text-left">
            <h3 className="text-xl font-bold leading-snug hover:text-[#38bdf8]">{paper.subject}</h3>
            <p className="mt-1 text-sm font-semibold text-[var(--hub-muted)]">{paper.title}</p>
          </button>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-[var(--hub-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              {paper.courseCode}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              {paper.branch}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Layers className="h-4 w-4" aria-hidden="true" />
              Semester {paper.semester}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              {paper.year}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <UserRound className="h-4 w-4" aria-hidden="true" />
              {paper.faculty}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {paper.tags.map((tag) => (
              <span key={tag} className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--hub-muted)]">
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="grid gap-3 lg:min-w-[230px]">
          <div className="rounded-[8px] bg-[var(--hub-soft)] p-3 text-sm text-[var(--hub-muted)]">
            <p className="font-bold text-[var(--hub-text)]">{formatCompact(paper.downloadCount)} downloads</p>
            <p className="mt-1">Uploaded by {paper.uploaderName}</p>
            <p>{paper.uploadDate}</p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant="primary" className="bg-[#2742d8] text-white hover:bg-[#1e32b8]" onClick={onOpen}>
              <Eye className="h-4 w-4" aria-hidden="true" />
              Preview
            </Button>
            <Button type="button" variant="glass" className="border-[var(--hub-border)] bg-[var(--hub-soft)] text-[var(--hub-text)]" onClick={onDownload}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Download
            </Button>
            <IconTextButton active={isLiked} icon={Heart} label={paper.likes.toString()} onClick={onLike} />
            <IconTextButton active={isSaved} icon={isSaved ? BookmarkCheck : Bookmark} label={paper.bookmarks.toString()} onClick={onSave} />
          </div>
          <button
            type="button"
            onClick={onReport}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-soft)] text-sm font-bold text-[var(--hub-muted)] transition hover:border-[#ef4444]/50 hover:text-[#ef4444]"
          >
            <Flag className="h-4 w-4" aria-hidden="true" />
            Report wrong paper
          </button>
        </div>
      </div>
    </article>
  );
}

function MockPaperPage({ paper, page }: { paper: QuestionPaper; page: number }) {
  const questions = [
    `Explain the core concepts from ${paper.subject} with a neat example.`,
    `Solve the numerical or coding problem based on ${paper.courseCode}.`,
    `Write short notes on any two important units from Semester ${paper.semester}.`,
    `Apply the method discussed by ${paper.faculty} to a VIT Bhopal style case study.`
  ];

  return (
    <div className="min-h-[720px] rounded-[8px] border border-slate-300 bg-white p-8 text-slate-900 shadow-2xl">
      <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-bold uppercase text-blue-700">VIT Bhopal PYQ Hub Preview</p>
          <h3 className="mt-2 text-2xl font-bold">{paper.subject}</h3>
          <p className="mt-1 text-sm text-slate-500">
            {paper.courseCode} - {paper.examType} - {paper.year}
          </p>
        </div>
        <div className="rounded-[8px] border border-slate-200 px-3 py-2 text-right text-sm">
          <p className="font-bold">Page {page}</p>
          <p className="text-slate-500">Marks: 50</p>
        </div>
      </div>
      <div className="mt-6 grid gap-5">
        {questions.map((question, index) => (
          <div key={question} className="rounded-[8px] border border-slate-200 p-4">
            <p className="font-bold">Q{index + 1 + (page - 1) * 4}. {question}</p>
            <div className="mt-4 h-20 rounded-[8px] bg-[linear-gradient(#f8fafc_24px,transparent_24px)] [background-size:100%_25px]" />
          </div>
        ))}
      </div>
      <p className="mt-8 text-center text-xs text-slate-400">
        Preview layout for sample data. Uploaded PDFs/images render directly when attached.
      </p>
    </div>
  );
}

function CommunityPanel() {
  return (
    <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-5 shadow-xl shadow-slate-950/10 backdrop-blur-xl">
      <SectionEyebrow icon={ThumbsUp} label="Community" />
      <h2 className="mt-2 text-2xl font-bold">Top contributors</h2>
      <div className="mt-4 grid gap-3">
        {contributors.map((contributor, index) => (
          <div key={contributor.name} className="grid grid-cols-[38px_minmax(0,1fr)_auto] items-center gap-3 rounded-[8px] bg-[var(--hub-soft)] p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[#f59e0b]/18 text-sm font-bold text-[#f59e0b]">
              #{index + 1}
            </div>
            <div className="min-w-0">
              <p className="truncate font-bold">{contributor.name}</p>
              <p className="truncate text-sm text-[var(--hub-muted)]">{contributor.branch} - {contributor.uploads} uploads</p>
            </div>
            <span className="rounded-[8px] bg-[#22c55e]/14 px-2 py-1 text-xs font-bold text-[#22c55e]">
              {contributor.points}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AnalyticsPanel({ title, items }: { title: string; items: { label: string; value: string }[] }) {
  return (
    <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-4 backdrop-blur-xl">
      <p className="font-bold">{title}</p>
      <div className="mt-4 grid gap-3">
        {items.map((item) => (
          <div key={item.label}>
            <div className="flex justify-between gap-3 text-sm">
              <span className="font-semibold">{item.label}</span>
              <span className="text-[var(--hub-muted)]">{item.value}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-[8px] bg-[var(--hub-soft)]">
              <div className="h-full rounded-[8px] bg-[#38bdf8]" style={{ width: item.value }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ManagementPanel() {
  const items = [
    { icon: Users, label: "Users", value: "Manage roles" },
    { icon: BookOpen, label: "Subjects", value: "112 active" },
    { icon: FileText, label: "Course codes", value: "248 mapped" },
    { icon: GraduationCap, label: "Branches", value: `${branches.length} branches` },
    { icon: Flag, label: "Reports", value: "Takedown queue" },
    { icon: FileSearch, label: "Duplicates", value: "3 flagged" }
  ];

  return (
    <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-4 backdrop-blur-xl">
      <p className="font-bold">Management</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {items.map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.label} className="rounded-[8px] bg-[var(--hub-soft)] p-3">
              <Icon className="h-4 w-4 text-[#38bdf8]" aria-hidden="true" />
              <p className="mt-2 text-sm font-bold">{item.label}</p>
              <p className="mt-1 text-xs text-[var(--hub-muted)]">{item.value}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function InfoPanel({ icon: Icon, title, text }: { icon: LucideIcon; title: string; text: string }) {
  return (
    <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-5 backdrop-blur-xl">
      <Icon className="h-5 w-5 text-[#38bdf8]" aria-hidden="true" />
      <p className="mt-3 font-bold">{title}</p>
      <p className="mt-2 text-sm leading-6 text-[var(--hub-muted)]">{text}</p>
    </div>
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
      className="h-11 w-full rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-soft)] px-3 text-sm font-semibold text-[var(--hub-text)] outline-none transition focus:border-[#38bdf8]"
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

function FieldLabel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-bold text-[var(--hub-muted)]">{label}</span>
      {children}
    </label>
  );
}

function SectionEyebrow({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-[#38bdf8]">
      <Icon className="h-4 w-4" aria-hidden="true" />
      {label}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, tone }: { icon: LucideIcon; label: string; value: string; tone: string }) {
  const tones: Record<string, string> = {
    blue: "text-[#7dd3fc] bg-[#0ea5e9]/18",
    teal: "text-[#5eead4] bg-[#14b8a6]/18",
    amber: "text-[#fbbf24] bg-[#f59e0b]/18",
    rose: "text-[#fda4af] bg-[#f43f5e]/18"
  };

  return (
    <div className="rounded-[8px] border border-white/18 bg-white/13 p-4 text-white shadow-xl shadow-slate-950/20 backdrop-blur-2xl">
      <div className={cn("flex h-10 w-10 items-center justify-center rounded-[8px]", tones[tone])}>
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="mt-4 text-3xl font-bold">{value}</p>
      <p className="mt-1 text-sm font-semibold text-white/70">{label}</p>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-soft)] p-3">
      <p className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--hub-muted)]">{label}</p>
      <p className="mt-2 truncate text-xl font-bold">{value}</p>
    </div>
  );
}

function SideMetric({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-panel)] p-4 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[var(--hub-muted)]">{label}</p>
          <p className="mt-1 text-2xl font-bold">{value}</p>
        </div>
        <Icon className="h-5 w-5 text-[#38bdf8]" aria-hidden="true" />
      </div>
    </div>
  );
}

function ResultTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-soft)] p-4">
      <p className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--hub-muted)]">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: PaperStatus }) {
  const classes =
    status === "Approved"
      ? "bg-[#22c55e]/14 text-[#22c55e]"
      : status === "Rejected"
        ? "bg-[#ef4444]/14 text-[#ef4444]"
        : "bg-[#f59e0b]/15 text-[#f59e0b]";

  return <span className={cn("inline-flex h-7 items-center rounded-[8px] px-2.5 text-xs font-bold", classes)}>{status}</span>;
}

function IconButton({
  title,
  onClick,
  icon: Icon,
  tone = "default"
}: {
  title: string;
  onClick: () => void;
  icon: LucideIcon;
  tone?: "default" | "danger";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-soft)] text-[var(--hub-text)] transition hover:-translate-y-0.5 hover:border-[#38bdf8]/60",
        tone === "danger" && "text-[#ef4444] hover:border-[#ef4444]/50"
      )}
      aria-label={title}
      title={title}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

function IconTextButton({
  active,
  icon: Icon,
  label,
  onClick
}: {
  active: boolean;
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-[8px] border border-[var(--hub-border)] bg-[var(--hub-soft)] px-3 text-sm font-bold text-[var(--hub-muted)] transition hover:text-[var(--hub-text)]",
        active && "border-[#38bdf8]/50 text-[#38bdf8]"
      )}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {label}
    </button>
  );
}
