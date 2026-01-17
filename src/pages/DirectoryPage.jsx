import { useState, useEffect } from 'react';
import { Search, MapPin, Linkedin, Briefcase, Filter, X, Users, Building2, Award, ChevronDown, ChevronUp } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

export const DirectoryPage = ({ onNavigate }) => {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState([]);
  const [filteredProfiles, setFilteredProfiles] = useState([]);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [batchYearFilter, setBatchYearFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState(''); // Added Role Filter (PDF Item #6)
  
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfiles();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [searchTerm, batchYearFilter, departmentFilter, locationFilter, roleFilter, profiles]);

  const fetchProfiles = async () => {
    try {
      const data = await api.getProfiles();
      // Sort by batch year (latest first)
      const sortedData = (data || []).sort((a, b) => (b.batchYear || 0) - (a.batchYear || 0));
      setProfiles(sortedData);
      setFilteredProfiles(sortedData);
    } catch (error) {
      console.error('Error fetching profiles:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = profiles;

    // 1. Search Filter
    if (searchTerm.trim()) {
      filtered = filtered.filter(
        (profile) =>
          profile.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          profile.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          profile.skills?.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // 2. Batch Year Filter
    if (batchYearFilter) {
      filtered = filtered.filter((profile) => profile.batchYear?.toString() === batchYearFilter.toString());
    }

    // 3. Department Filter
    if (departmentFilter) {
      filtered = filtered.filter((profile) => profile.department === departmentFilter);
    }

    // 4. Role Filter (PDF Item #6)
    if (roleFilter) {
        filtered = filtered.filter((profile) => profile.role === roleFilter);
    }

    // 5. Location Filter
    if (locationFilter) {
      if (locationFilter === 'remote') {
        filtered = filtered.filter(profile => profile.location?.toLowerCase().includes('remote'));
      } else {
        filtered = filtered.filter(profile => profile.location?.toLowerCase().includes(locationFilter));
      }
    }

    setFilteredProfiles(filtered);
  };

  // Get unique options for dropdowns
  const batchYears = [...new Set(profiles.map(p => p.batchYear).filter(Boolean))].sort((a, b) => b - a);
  const departments = [...new Set(profiles.map(p => p.department).filter(Boolean))].sort();

  const clearFilters = () => {
    setSearchTerm('');
    setBatchYearFilter('');
    setDepartmentFilter('');
    setLocationFilter('');
    setRoleFilter('');
  };

  if (!user) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Please login to view the directory</h2>
          <button onClick={() => onNavigate('login')} className="px-6 py-3 bg-primary-600 text-white rounded-xl">Login</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative overflow-hidden font-sans transition-colors duration-300">
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-serif text-5xl font-bold text-slate-900 dark:text-white mb-4">
            GSV Directory
          </h1>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Connect with {filteredProfiles.length} students and alumni from Gati Shakti Vishwavidyalaya.
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200 dark:border-slate-700 mb-12 shadow-sm">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative group">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name, company, or skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-16 pr-6 py-4 bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-700 rounded-2xl text-lg text-slate-900 dark:text-white outline-none focus:border-primary-500 transition-all"
              />
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center justify-between space-x-3 px-8 py-4 border-2 rounded-2xl font-semibold transition-all duration-300 min-w-[160px] ${
                showFilters ? 'bg-primary-50 border-primary-200 text-primary-700' : 'bg-white border-slate-200 text-slate-700 hover:border-primary-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <Filter className="w-5 h-5" />
                <span>Filters</span>
              </div>
              {showFilters ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
          </div>

          {/* Advanced Filters Grid */}
          {showFilters && (
            <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-700/50 animate-in slide-in-from-top-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {/* Role Filter */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 ml-1">Role</label>
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="w-full p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  >
                    <option value="">All Roles</option>
                    <option value="alumni">Alumni</option>
                    <option value="student">Student</option>
                  </select>
                </div>

                {/* Batch Filter */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 ml-1">Batch Year</label>
                  <select
                    value={batchYearFilter}
                    onChange={(e) => setBatchYearFilter(e.target.value)}
                    className="w-full p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  >
                    <option value="">All Batches</option>
                    {batchYears.map((year) => <option key={year} value={year}>{year}</option>)}
                  </select>
                </div>

                {/* Department Filter */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 ml-1">Department</label>
                  <select
                    value={departmentFilter}
                    onChange={(e) => setDepartmentFilter(e.target.value)}
                    className="w-full p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  >
                    <option value="">All Departments</option>
                    {departments.map((dept) => <option key={dept} value={dept}>{dept}</option>)}
                  </select>
                </div>

                {/* Location Filter */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3 ml-1">Location</label>
                  <input
                    type="text"
                    placeholder="City (e.g. Mumbai)"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value.toLowerCase())}
                    className="w-full p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              
              <div className="flex justify-end mt-6">
                <button onClick={clearFilters} className="px-6 py-2.5 text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg flex items-center">
                  <X className="w-4 h-4 mr-2" /> Reset Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profiles Grid */}
        {loading ? (
          <div className="text-center py-24"><div className="inline-block w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div></div>
        ) : filteredProfiles.length === 0 ? (
          <div className="text-center py-24">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">No Matches Found</h3>
            <button onClick={clearFilters} className="text-primary-600 hover:underline">Clear all filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProfiles.map((profile) => (
              <div
                key={profile._id || profile.id}
                className="group flex flex-col bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden hover:shadow-lg transition-all duration-300"
              >
                <div className="p-6 flex flex-col items-center flex-1">
                  {/* Avatar */}
                  <div className="w-24 h-24 mb-4">
                    {profile.avatarUrl ? (
                      <img
                        src={profile.avatarUrl}
                        alt={profile.fullName}
                        className="w-full h-full rounded-full object-cover border-4 border-slate-50 dark:border-slate-700"
                      />
                    ) : (
                      <div className="w-full h-full rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-3xl font-serif font-bold text-slate-400">
                        {profile.fullName?.charAt(0)?.toUpperCase()}
                      </div>
                    )}
                  </div>

                  <h3 className="font-serif text-xl font-bold text-slate-900 dark:text-white text-center mb-1 line-clamp-1">
                    {profile.fullName}
                  </h3>
                  <div className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400 mb-2">
                    {profile.role} • {profile.batchYear}
                  </div>

                  <div className="w-full space-y-2 mb-6 text-center">
                    {profile.company && (
                      <div className="flex items-center justify-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                        <Briefcase size={14} />
                        <span className="truncate">{profile.company}</span>
                      </div>
                    )}
                    {profile.location && (
                      <div className="flex items-center justify-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                        <MapPin size={14} />
                        <span className="truncate">{profile.location}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions - PDF Item #7 FIX */}
                  <div className="mt-auto w-full pt-4 border-t border-slate-100 dark:border-slate-700 flex gap-2">
                    <button
                      onClick={() => onNavigate('profile', profile._id || profile.id)} // FIX: Passing ID correctly
                      className="flex-1 py-2 text-sm font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg hover:opacity-90 transition-opacity"
                    >
                      View Profile
                    </button>
                    {profile.linkedinUrl && (
                      <a
                        href={profile.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 text-slate-500 hover:text-[#0077b5] hover:bg-slate-50 rounded-lg transition-colors"
                      >
                        <Linkedin size={20} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};