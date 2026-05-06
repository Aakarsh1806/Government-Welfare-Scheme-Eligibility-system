import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2, Plus, Search, LogOut, Bell, ChevronDown,
  Pencil, Trash2, Eye, CheckCircle2, Clock, XCircle,
  BarChart3, Users, FileText, Layers, X, ChevronRight
} from "lucide-react";

const initialSchemes = [
  { id: 1, title: "PM-KISAN Samman Nidhi", dept: "Agriculture", status: "active", beneficiaries: 14200, budget: "₹8.5 Cr", deadline: "30 Jun 2025", eligibility: "Small farmers, income < ₹2L" },
  { id: 2, title: "Ayushman Bharat – PMJAY", dept: "Health", status: "active", beneficiaries: 32800, budget: "₹42 Cr", deadline: "Open", eligibility: "BPL families, income < ₹1.5L" },
  { id: 3, title: "PM Awas Yojana Urban", dept: "Housing", status: "active", beneficiaries: 8900, budget: "₹22 Cr", deadline: "31 Mar 2025", eligibility: "EWS/LIG, income < ₹6L" },
  { id: 4, title: "National Scholarship Portal", dept: "Education", status: "review", beneficiaries: 5400, budget: "₹6.4 Cr", deadline: "15 Nov 2025", eligibility: "Students, family income < ₹3.5L" },
  { id: 5, title: "MGNREGS Work Programme", dept: "Labour", status: "active", beneficiaries: 67000, budget: "₹120 Cr", deadline: "Open", eligibility: "Rural adult members" },
  { id: 6, title: "Pradhan Mantri Vaya Vandana", dept: "Finance", status: "closed", beneficiaries: 3200, budget: "₹5.2 Cr", deadline: "31 Dec 2024", eligibility: "Senior citizens 60+" },
  { id: 7, title: "Skill India Digital Programme", dept: "Skill Dev.", status: "review", beneficiaries: 9800, budget: "₹11 Cr", deadline: "Open", eligibility: "18-35 years, Class 10 pass" },
];

const depts = ["Agriculture", "Health", "Housing", "Education", "Labour", "Finance", "Social Welfare", "Skill Dev.", "Women & Child"];

const stats = [
  { icon: Layers, label: "Total Schemes", value: "247", change: "+12 this month", color: "#002d72", bg: "#dbeafe" },
  { icon: Users, label: "Total Beneficiaries", value: "1.42 Lakh", change: "+8.3% vs last quarter", color: "#065f46", bg: "#d1fae5" },
  { icon: BarChart3, label: "Budget Utilised", value: "₹214 Cr", change: "67% of allocated", color: "#78350f", bg: "#fef3c7" },
  { icon: FileText, label: "Pending Reviews", value: "23", change: "SLA breach in 5", color: "#7f1d1d", bg: "#fee2e2" },
];

function StatusBadge({ status }) {
  const map = {
    active: { label: "Active", cls: "bg-green-100 text-green-800" },
    review: { label: "Under Review", cls: "bg-yellow-100 text-yellow-800" },
    closed: { label: "Closed", cls: "bg-gray-100 text-gray-600" },
    draft: { label: "Draft", cls: "bg-purple-100 text-purple-800" },
  };
  const { label, cls } = map[status] || map.draft;
  return <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${cls}`}>{label}</span>;
}

const emptyForm = { title: "", dept: "", description: "", minAge: "", maxAge: "", maxIncome: "", state: "All States", gender: "All", budget: "", deadline: "", status: "draft" };

export default function AdminPortal() {
  const navigate = useNavigate();
  const [schemes, setSchemes] = useState(initialSchemes);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saved, setSaved] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const filtered = schemes.filter(s => {
    const matchSearch = s.title.toLowerCase().includes(search.toLowerCase()) || s.dept.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || s.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const handleSave = (e) => {
    e.preventDefault();
    const newScheme = {
      id: Date.now(),
      title: form.title,
      dept: form.dept,
      status: form.status,
      beneficiaries: 0,
      budget: form.budget ? `₹${form.budget}` : "—",
      deadline: form.deadline || "Open",
      eligibility: `${form.gender !== "All" ? form.gender + ", " : ""}Age ${form.minAge || "0"}–${form.maxAge || "60"}, Income < ₹${form.maxIncome || "N/A"}`
    };
    setSchemes([newScheme, ...schemes]);
    setSaved(true);
    setTimeout(() => { setSaved(false); setShowForm(false); setForm(emptyForm); }, 1800);
  };

  const handleDelete = (id) => {
    setSchemes(schemes.filter(s => s.id !== id));
    setDeleteId(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Bar */}
      <div style={{ backgroundColor: "#002d72" }} className="px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Building2 className="w-6 h-6 text-white" />
            <div>
              <p className="text-white font-bold text-sm">VikasLink Admin Portal</p>
              <p className="text-blue-200 text-xs">District Welfare Officer · Hyderabad, Telangana</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-full hover:bg-blue-800 transition-colors">
              <Bell className="w-5 h-5 text-blue-200" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-400" />
            </button>
            <button onClick={() => navigate("/")} className="flex items-center gap-1.5 text-blue-200 hover:text-white text-sm font-medium transition-colors">
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 text-sm text-gray-500">
          <span>Home</span><ChevronRight className="w-4 h-4" />
          <span className="text-gray-900 font-medium">Scheme Management</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map(({ icon: Icon, label, value, change, color, bg }) => (
            <div key={label} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: bg }}>
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
                <p className="text-sm text-gray-500 font-medium">{label}</p>
              </div>
              <p className="text-2xl font-extrabold text-gray-900">{value}</p>
              <p className="text-xs text-gray-400 mt-1">{change}</p>
            </div>
          ))}
        </div>

        {/* Main Layout */}
        <div className={`flex gap-6 ${showForm ? "flex-col lg:flex-row" : ""}`}>
          {/* Table Section */}
          <div className="flex-1 min-w-0">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
              {/* Toolbar */}
              <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center gap-3 justify-between">
                <div>
                  <h2 className="font-bold text-gray-900 text-base">Scheme Registry</h2>
                  <p className="text-sm text-gray-500">{filtered.length} of {schemes.length} schemes</p>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      placeholder="Search schemes..."
                      className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 w-52"
                    />
                  </div>
                  <select
                    value={filterStatus}
                    onChange={e => setFilterStatus(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none"
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="review">Under Review</option>
                    <option value="closed">Closed</option>
                    <option value="draft">Draft</option>
                  </select>
                  <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center gap-2 px-4 py-2 text-white text-sm font-bold rounded-lg transition-opacity"
                    style={{ backgroundColor: "#002d72" }}
                    onMouseEnter={e => e.currentTarget.style.opacity = "0.9"}
                    onMouseLeave={e => e.currentTarget.style.opacity = "1"}
                  >
                    <Plus className="w-4 h-4" /> New Scheme
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="text-left px-6 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Scheme</th>
                      <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Department</th>
                      <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Beneficiaries</th>
                      <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Budget</th>
                      <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Deadline</th>
                      <th className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((s, i) => (
                      <tr key={s.id} className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${i % 2 === 0 ? "" : "bg-gray-50/50"}`}>
                        <td className="px-6 py-4">
                          <p className="font-semibold text-gray-800 text-sm">{s.title}</p>
                          <p className="text-xs text-gray-400 mt-0.5">{s.eligibility}</p>
                        </td>
                        <td className="px-4 py-4">
                          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-800">{s.dept}</span>
                        </td>
                        <td className="px-4 py-4"><StatusBadge status={s.status} /></td>
                        <td className="px-4 py-4 font-semibold text-gray-800">{s.beneficiaries.toLocaleString()}</td>
                        <td className="px-4 py-4 font-semibold text-gray-800">{s.budget}</td>
                        <td className="px-4 py-4 text-gray-600">{s.deadline}</td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-1">
                            <button className="p-1.5 rounded hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors"><Eye className="w-4 h-4" /></button>
                            <button className="p-1.5 rounded hover:bg-yellow-50 text-gray-400 hover:text-yellow-600 transition-colors"><Pencil className="w-4 h-4" /></button>
                            <button onClick={() => setDeleteId(s.id)} className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filtered.length === 0 && (
                  <div className="text-center py-16 text-gray-400">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">No schemes found</p>
                    <p className="text-sm">Try adjusting your search or filters</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar Form */}
          {showForm && (
            <div className="w-full lg:w-96 flex-shrink-0">
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden sticky top-4">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100" style={{ backgroundColor: "#002d72" }}>
                  <div>
                    <h3 className="font-bold text-white text-base">Create New Scheme</h3>
                    <p className="text-blue-200 text-xs">Fill eligibility parameters</p>
                  </div>
                  <button onClick={() => setShowForm(false)} className="p-1 rounded-full hover:bg-blue-800 transition-colors">
                    <X className="w-5 h-5 text-white" />
                  </button>
                </div>
                <form onSubmit={handleSave} className="px-6 py-5 space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Scheme Title *</label>
                    <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. PM Jan Dhan Yojana" className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Department *</label>
                    <select required value={form.dept} onChange={e => setForm({ ...form, dept: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none">
                      <option value="">Select department</option>
                      {depts.map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1.5">Description</label>
                    <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Brief scheme description..." className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none resize-none" />
                  </div>

                  <div className="border-t border-gray-100 pt-4">
                    <p className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-3">Eligibility Parameters</p>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Min Age</label>
                        <input type="number" value={form.minAge} onChange={e => setForm({ ...form, minAge: e.target.value })} placeholder="18" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none" />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Max Age</label>
                        <input type="number" value={form.maxAge} onChange={e => setForm({ ...form, maxAge: e.target.value })} placeholder="60" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none" />
                      </div>
                    </div>
                    <div className="mt-3">
                      <label className="block text-xs text-gray-500 mb-1">Max Annual Income (₹)</label>
                      <input type="number" value={form.maxIncome} onChange={e => setForm({ ...form, maxIncome: e.target.value })} placeholder="e.g. 200000" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none" />
                    </div>
                    <div className="grid grid-cols-2 gap-3 mt-3">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">Gender</label>
                        <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none">
                          <option>All</option>
                          <option>Male</option>
                          <option>Female</option>
                          <option>Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">State</label>
                        <select value={form.state} onChange={e => setForm({ ...form, state: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none">
                          <option>All States</option>
                          <option>Telangana</option>
                          <option>Andhra Pradesh</option>
                          <option>Maharashtra</option>
                          <option>Tamil Nadu</option>
                          <option>Karnataka</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Budget (₹ Cr)</label>
                      <input value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} placeholder="e.g. 12.5 Cr" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none" />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Deadline</label>
                      <input type="date" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Initial Status</label>
                    <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none">
                      <option value="draft">Draft</option>
                      <option value="review">Submit for Review</option>
                      <option value="active">Publish Active</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className={`w-full py-3 rounded-lg text-sm font-bold transition-all ${saved ? "bg-green-600 text-white" : "text-white"}`}
                    style={!saved ? { backgroundColor: "#002d72" } : {}}
                  >
                    {saved ? "✓ Scheme Created!" : "Create Scheme"}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="font-bold text-gray-900 text-lg mb-2">Delete Scheme?</h3>
            <p className="text-sm text-gray-500 mb-6">This action cannot be undone. The scheme will be permanently removed from the registry.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 border border-gray-300 rounded-lg text-sm font-semibold hover:bg-gray-50 transition-colors">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 py-2.5 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
