import React from 'react';
import { BookOpen, Code2, Presentation, Briefcase, Target } from 'lucide-react';

export function PlacementResources() {
  const resourceCategories = [
    {
      title: "Data Structures & Algorithms",
      icon: Code2,
      color: "bg-[#00E5BC]",
      links: [
        { title: "NeetCode 150", type: "Practice", diff: "Medium", url: "https://neetcode.io/practice?tab=neetcode150" },
        { title: "Striver's A2Z DSA Sheet", type: "Sheet", diff: "Hard", url: "https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet" },
        { title: "LeetCode Top Interview 150", type: "Practice", diff: "Varies", url: "https://leetcode.com/studyplan/top-interview-150/" }
      ]
    },
    {
      title: "CS Fundamentals",
      icon: BookOpen,
      color: "bg-[#FFDE00]",
      links: [
        { title: "OS Roadmap (Gate Smashers)", type: "Course", diff: "Easy", url: "https://www.gatesmashers.com/roadmaps/operating-systems" },
        { title: "DBMS Interview Questions", type: "Article", diff: "Medium", url: "https://www.geeksforgeeks.org/dbms/commonly-asked-dbms-interview-questions/" },
        { title: "Computer Networks Interview Questions", type: "Article", diff: "Medium", url: "https://www.geeksforgeeks.org/interview-prep/os-cn-dbms-interview-questions/" }
      ]
    },
    {
      title: "Aptitude & Reasoning",
      icon: Target,
      color: "bg-[#FF89BB]",
      links: [
        { title: "IndiaBIX Quant", type: "Practice", diff: "Medium", url: "https://www.indiabix.com/aptitude/questions-and-answers/" },
        { title: "Logical Reasoning Basics", type: "Practice", diff: "Easy", url: "https://www.indiabix.com/logical-reasoning/questions-and-answers/" }
      ]
    },
    {
      title: "HR & Resume",
      icon: Briefcase,
      color: "bg-[#00CCFF]",
      links: [
        { title: "HR Interview Questions", type: "Article", diff: "Easy", url: "https://www.geeksforgeeks.org/hr/hr-interview-questions/" },
        { title: "Resume ATS Checker", type: "Tool", diff: "N/A", url: "https://www.jobscan.co/" },
        { title: "Mock Interview Guide", type: "PDF", diff: "Medium", url: "https://career.ufl.edu/wp-content/uploads/2023/12/Mock-Interview-Guide.pdf" }
      ]
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
      {resourceCategories.map((cat) => (
        <div key={cat.title} className="bg-white border-[3px] border-black rounded-lg p-4 sm:p-6 shadow-[6px_6px_0px_0px_#000]">
          <div className="flex items-center gap-3 mb-4 border-b-[3px] border-black pb-3">
            <div className={`w-10 h-10 border-[2px] border-black rounded-md flex items-center justify-center shadow-[2px_2px_0px_0px_#000] ${cat.color}`}>
              <cat.icon className="w-5 h-5 text-black" />
            </div>
            <h3 className="font-black uppercase text-sm sm:text-base">{cat.title}</h3>
          </div>
          
          <div className="space-y-3">
            {cat.links.map((link) => (
              <a
                key={link.title}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${link.title} in a new tab`}
                className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 p-2 rounded-md hover:bg-gray-50 border-[2px] border-transparent hover:border-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black transition-colors cursor-pointer group"
              >
                <span className="font-bold text-xs sm:text-sm group-hover:underline group-focus-visible:underline underline-offset-4">{link.title}</span>
                <div className="flex gap-2">
                  <span className="text-[9px] font-black uppercase bg-gray-100 border border-black px-1.5 py-0.5">
                    {link.type}
                  </span>
                  <span className="text-[9px] font-black uppercase bg-gray-100 border border-black px-1.5 py-0.5">
                    {link.diff}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
