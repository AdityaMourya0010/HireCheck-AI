import React from 'react';
import { FiTrash2, FiPlus } from 'react-icons/fi';

function Input({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <div className='flex flex-col gap-1.5'>
      <label className='text-[11px] font-semibold text-zinc-400 uppercase tracking-wider'>
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        value={value}
        className='bg-white/5 border border-white/10 text-white text-xs sm:text-sm rounded-xl px-3.5 py-2.5 outline-none focus:border-blue-400/60 focus:bg-white/[0.07] transition-all placeholder-zinc-500'
      />
    </div>
  );
}

function EntryCard({ children, onRemove }) {
  return (
    <div className='relative overflow-hidden bg-white/[0.03] border border-white/10 rounded-2xl p-4 shadow-[0_8px_24px_rgba(0,0,0,0.3)]'>
      <button
        type='button'
        onClick={onRemove}
        aria-label='Remove entry'
        className='absolute top-3 right-3 z-10 w-7 h-7 rounded-lg flex items-center justify-center text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer'
      >
        <FiTrash2 size={14} />
      </button>
      <div className='relative flex flex-col gap-3 pr-7'>
        {children}
      </div>
    </div>
  );
}

function TextArea({ label, value, onChange, placeholder, rows = 3 }) {
  return (
    <div className='flex flex-col gap-1.5'>
      <label className='text-[11px] font-semibold text-zinc-400 uppercase tracking-wider'>
        {label}
      </label>
      <textarea
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        value={value}
        rows={rows}
        className='bg-white/5 border border-white/10 text-white text-xs sm:text-sm rounded-xl px-3.5 py-2.5 outline-none focus:border-blue-400/60 focus:bg-white/[0.07] transition-all placeholder-zinc-500 resize-none'
      />
    </div>
  );
}

function ResumeForm({ step, data, setData }) {
  if (step === 1) {
    return (
      <div className='grid grid-cols-1 sm:grid-cols-2 gap-3.5'>
        <Input
          label="Full Name"
          placeholder="Candidate Name"
          onChange={(v) => setData({ ...data, name: v })}
          value={data.name}
        />
        <Input
          label="Email"
          placeholder="candidate@email.com"
          onChange={(v) => setData({ ...data, email: v })}
          value={data.email}
        />
        <Input
          label="Phone"
          placeholder="+91 9876543210"
          onChange={(v) => setData({ ...data, phone: v })}
          value={data.phone}
        />
        <Input
          label="Location"
          placeholder="Bengaluru, IN"
          onChange={(v) => setData({ ...data, location: v })}
          value={data.location}
        />
        <Input
          label="LinkedIn Handle"
          placeholder="linkedin-username"
          onChange={(v) => setData({ ...data, linkedin: v })}
          value={data.linkedin}
        />
        <Input
          label="GitHub Handle"
          placeholder="github-username"
          value={data.github}
          onChange={(v) => setData({ ...data, github: v })}
        />
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className='flex flex-col gap-3'>
        <TextArea
          label="Professional Summary"
          placeholder="Backend Developer with 2+ years of experience building scalable Node.js and MongoDB applications..."
          rows={5}
          onChange={(v) => setData({ ...data, summary: v })}
          value={data.summary}
        />
        <p className='text-[11px] text-zinc-500'>
          Leave empty to skip this section.
        </p>
      </div>
    );
  }

  if (step === 3) {
    return (
      <div className='flex flex-col gap-3'>
        <TextArea
          label="Skills (comma separated)"
          placeholder="JavaScript, TypeScript, React, Node.js, Express, MongoDB, Redis, Docker, AWS, Git"
          rows={4}
          onChange={(v) => setData({ ...data, skills: v })}
          value={data.skills}
        />
        <p className='text-[11px] text-zinc-500'>
          Leave empty to skip this section.
        </p>
      </div>
    );
  }

  if (step === 4) {
    const addExp = () => {
      setData({
        ...data,
        experience: [
          ...data.experience,
          { company: "", role: "", duration: "", description: "" }
        ]
      });
    };

    const removeExp = (index) => {
      setData({
        ...data,
        experience: data.experience.filter((_, i) => i !== index)
      });
    };

    const updateExp = (index, field, value) => {
      const updated = data.experience.map((exp, i) =>
        i === index ? { ...exp, [field]: value } : exp
      );
      setData({ ...data, experience: updated });
    };

    return (
      <div className='flex flex-col gap-3.5'>
        {data.experience.length === 0 && (
          <p className='text-xs text-zinc-500 text-center py-4'>
            No experience added yet. Click below to add.
          </p>
        )}

        {data.experience.map((exp, index) => (
          <EntryCard key={index} onRemove={() => removeExp(index)}>
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
              <Input
                label="Company"
                placeholder="Acme Technologies"
                onChange={(v) => updateExp(index, "company", v)}
                value={exp.company}
              />
              <Input
                label="Role"
                placeholder="Backend Developer"
                onChange={(v) => updateExp(index, "role", v)}
                value={exp.role}
              />
            </div>
            <Input
              label="Duration"
              placeholder="Jan 2023 - Dec 2024"
              onChange={(v) => updateExp(index, "duration", v)}
              value={exp.duration}
            />
            <TextArea
              label="Description"
              placeholder={"• Built REST APIs\n• Improved performance by 40%"}
              onChange={(v) => updateExp(index, "description", v)}
              value={exp.description}
            />
          </EntryCard>
        ))}

        <button
          type='button'
          onClick={addExp}
          className='flex items-center justify-center gap-1.5 w-full py-2.5 border border-dashed border-white/15 rounded-xl text-xs font-medium text-zinc-300 hover:border-blue-400/50 hover:text-cyan-300 hover:bg-blue-500/5 transition-all cursor-pointer'
        >
          <FiPlus size={14} /> Add Experience
        </button>
      </div>
    );
  }

  if (step === 5) {
    const addPro = () => {
      setData({
        ...data,
        projects: [
          ...data.projects,
          { name: "", role: "", techStack: "", github: "", description: "" }
        ]
      });
    };

    const removePro = (index) => {
      setData({
        ...data,
        projects: data.projects.filter((_, i) => i !== index)
      });
    };

    const updatePro = (index, field, value) => {
      const updated = data.projects.map((pro, i) =>
        i === index ? { ...pro, [field]: value } : pro
      );
      setData({ ...data, projects: updated });
    };

    return (
      <div className='flex flex-col gap-3.5'>
        {data.projects.length === 0 && (
          <p className='text-xs text-zinc-500 text-center py-4'>
            No projects added yet. Click below to add.
          </p>
        )}

        {data.projects.map((pro, index) => (
          <EntryCard key={index} onRemove={() => removePro(index)}>
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
              <Input
                label="Project Name"
                placeholder="HireCheck AI"
                onChange={(v) => updatePro(index, "name", v)}
                value={pro.name}
              />
              <Input
                label="Tech Stack"
                placeholder="React, Node.js, MongoDB"
                onChange={(v) => updatePro(index, "techStack", v)}
                value={pro.techStack}
              />
            </div>
            <Input
              label="GitHub Link"
              value={pro.github}
              onChange={(v) => updatePro(index, "github", v)}
              placeholder="github.com/username/project"
            />
            <TextArea
              label="Description"
              value={pro.description}
              onChange={(v) => updatePro(index, "description", v)}
              placeholder="AI-powered interview preparation platform with mock interviews and resume builder."
            />
          </EntryCard>
        ))}

        <button
          type='button'
          onClick={addPro}
          className='flex items-center justify-center gap-1.5 w-full py-2.5 border border-dashed border-white/15 rounded-xl text-xs font-medium text-zinc-300 hover:border-blue-400/50 hover:text-cyan-300 hover:bg-blue-500/5 transition-all cursor-pointer'
        >
          <FiPlus size={14} /> Add Projects
        </button>
      </div>
    );
  }

  if (step === 6) {
    const addEdu = () => {
      setData({
        ...data,
        education: [
          ...data.education,
          { college: "", degree: "", branch: "", cgpa: "", year: "" }
        ]
      });
    };

    const removeEdu = (index) => {
      setData({
        ...data,
        education: data.education.filter((_, i) => i !== index)
      });
    };

    const updateEdu = (index, field, value) => {
      const updated = data.education.map((edu, i) =>
        i === index ? { ...edu, [field]: value } : edu
      );
      setData({ ...data, education: updated });
    };

    return (
      <div className='flex flex-col gap-3.5'>
        {data.education.length === 0 && (
          <p className='text-xs text-zinc-500 text-center py-4'>
            No Education added yet. Click below to add.
          </p>
        )}

        {data.education.map((edu, index) => (
          <EntryCard key={index} onRemove={() => removeEdu(index)}>
            <Input
              label="College / University"
              value={edu.college}
              onChange={(v) => updateEdu(index, "college", v)}
              placeholder="National Institute of Technology"
            />
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
              <Input
                label="Degree"
                value={edu.degree}
                onChange={(v) => updateEdu(index, "degree", v)}
                placeholder="B.Tech"
              />
              <Input
                label="Branch"
                value={edu.branch}
                onChange={(v) => updateEdu(index, "branch", v)}
                placeholder="Computer Science"
              />
            </div>
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
              <Input
                label="CGPA"
                value={edu.cgpa}
                onChange={(v) => updateEdu(index, "cgpa", v)}
                placeholder="8.5"
              />
              <Input
                label="Year"
                value={edu.year}
                onChange={(v) => updateEdu(index, "year", v)}
                placeholder="2021 - 2025"
              />
            </div>
          </EntryCard>
        ))}

        <button
          type='button'
          onClick={addEdu}
          className='flex items-center justify-center gap-1.5 w-full py-2.5 border border-dashed border-white/15 rounded-xl text-xs font-medium text-zinc-300 hover:border-blue-400/50 hover:text-cyan-300 hover:bg-blue-500/5 transition-all cursor-pointer'
        >
          <FiPlus size={14} /> Add Education
        </button>
      </div>
    );
  }

  return null;
}

export default ResumeForm;
