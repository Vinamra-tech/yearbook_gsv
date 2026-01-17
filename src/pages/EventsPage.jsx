import { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, Plus, X, User, Image as ImageIcon, Loader } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';

export const EventsPage = ({ onNavigate }) => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('upcoming');
  
  // Modal & Form State
  const [showModal, setShowModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    type: 'meetup', // Default type
    registrationLink: ''
  });

  // 1. Fetch Events on Mount
  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const data = await api.getEvents();
      setEvents(data);
    } catch (error) {
      console.error('Failed to load events', error);
    } finally {
      setLoading(false);
    }
  };

  // 2. Filter Logic (Upcoming vs Past)
  const filteredEvents = events.filter((event) => {
    const eventDate = new Date(event.date); // Backend uses 'date'
    const now = new Date();
    // Reset hours to compare just the dates effectively
    now.setHours(0, 0, 0, 0);
    eventDate.setHours(0, 0, 0, 0);

    return filter === 'upcoming' ? eventDate >= now : eventDate < now;
  });

  // 3. Handle File Selection
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  // 4. Handle Form Submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = new FormData();
      // Append text fields
      Object.keys(formData).forEach(key => data.append(key, formData[key]));
      // Append file
      if (selectedFile) data.append('image', selectedFile);

      await api.createEvent(data);
      
      // Reset and Close
      setShowModal(false);
      setFormData({ title: '', description: '', date: '', time: '', location: '', type: 'meetup', registrationLink: '' });
      setSelectedFile(null);
      setPreviewUrl(null);
      loadEvents(); // Refresh list
      alert('Event created successfully!');
    } catch (error) {
      alert(error.message || 'Failed to create event');
    } finally {
      setSubmitting(false);
    }
  };

  const isAlumni = user?.role === 'alumni';

  return (
    <div className="min-h-screen pt-20 bg-slate-50 dark:bg-slate-900 relative overflow-hidden transition-colors duration-300">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* Header Section */}
        <div className="mb-12 text-center relative">
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-slate-900 dark:text-white mb-4">
            Events & Reunions
          </h1>

          <p className="text-xl text-slate-500 dark:text-slate-400 mb-8 max-w-2xl mx-auto leading-relaxed">
            Stay connected through college events and alumni gatherings
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-8">
            {/* Filter Buttons */}
            <div className="flex space-x-4">
              <button
                onClick={() => setFilter('upcoming')}
                className={`px-6 py-2.5 rounded-lg font-medium transition-all duration-300 ${
                  filter === 'upcoming'
                    ? 'bg-primary-600 text-white shadow-md'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                Upcoming
              </button>
              <button
                onClick={() => setFilter('past')}
                className={`px-6 py-2.5 rounded-lg font-medium transition-all duration-300 ${
                  filter === 'past'
                    ? 'bg-primary-600 text-white shadow-md'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                Past
              </button>
            </div>

            {/* Host Event Button (Alumni Only) */}
            {isAlumni && (
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center space-x-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-2.5 rounded-lg font-bold hover:opacity-90 transition-all shadow-lg"
              >
                <Plus size={18} />
                <span>Host Event</span>
              </button>
            )}
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="text-center py-20">
            <Loader className="w-10 h-10 animate-spin mx-auto text-primary-600" />
            <p className="mt-4 text-slate-500">Loading events...</p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <Calendar className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
              No {filter} events found
            </h3>
            <p className="text-slate-500 dark:text-slate-400">
              {filter === 'upcoming' ? 'Check back later for new gatherings!' : 'No past events in records.'}
            </p>
          </div>
        ) : (
          /* Events Grid */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {filteredEvents.map((event) => (
              <div
                key={event._id}
                className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm overflow-hidden hover:shadow-xl transition-all duration-300 border border-slate-200 dark:border-slate-700 flex flex-col group"
              >
                {/* Event Image */}
                <div className="h-56 relative overflow-hidden bg-slate-100 dark:bg-slate-700">
                  {event.image ? (
                    <img
                      src={event.image}
                      alt={event.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      <ImageIcon size={48} />
                    </div>
                  )}
                  {/* Event Type Badge */}
                  <div className="absolute top-4 left-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm text-primary-600 dark:text-primary-400 text-xs font-bold uppercase px-3 py-1 rounded-full shadow-sm">
                    {event.type}
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-2xl font-serif font-bold text-slate-900 dark:text-white mb-2 line-clamp-1">
                        {event.title}
                      </h3>
                      {/* Host Info */}
                      <div className="flex items-center text-sm text-slate-500 dark:text-slate-400">
                        <User size={14} className="mr-1" />
                        <span>Hosted by {event.organizer?.fullName || 'Alumni'}</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-slate-600 dark:text-slate-400 mb-6 line-clamp-2 flex-1">
                    {event.description}
                  </p>

                  <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-700">
                    <div className="flex items-center text-sm text-slate-600 dark:text-slate-300 font-medium">
                      <Calendar className="w-4 h-4 mr-2 text-primary-600" />
                      <span>{new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>

                    <div className="flex items-center text-sm text-slate-600 dark:text-slate-300">
                      <Clock className="w-4 h-4 mr-2 text-primary-600" />
                      <span>{event.time}</span>
                    </div>

                    <div className="flex items-center text-sm text-slate-600 dark:text-slate-300">
                      <MapPin className="w-4 h-4 mr-2 text-primary-600" />
                      <span>{event.location}</span>
                    </div>
                  </div>

                  {event.registrationLink && filter === 'upcoming' && (
                    <a
                      href={event.registrationLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 block w-full text-center py-2.5 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 rounded-lg font-semibold hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors"
                    >
                      Register Now
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CREATE EVENT MODAL */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg p-6 shadow-2xl border border-slate-200 dark:border-slate-700 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Host an Event</h2>
                <button 
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                >
                  <X size={24} className="text-slate-500" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Image Upload Area */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Event Banner</label>
                  <div className="relative group w-full h-40 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 overflow-hidden hover:border-primary-500 transition-colors">
                    {previewUrl ? (
                      <>
                        <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => { setSelectedFile(null); setPreviewUrl(null); }}
                          className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full shadow-lg hover:bg-red-600 transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </>
                    ) : (
                      <label className="flex flex-col items-center justify-center w-full h-full cursor-pointer">
                        <ImageIcon className="w-8 h-8 text-slate-400 mb-2 group-hover:text-primary-500 transition-colors" />
                        <span className="text-sm text-slate-500">Click to upload banner</span>
                        <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                      </label>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Event Title</label>
                  <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white focus:ring-2 focus:ring-primary-500 outline-none" placeholder="e.g. Alumni Meetup 2024" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Date</label>
                    <input required type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white focus:ring-2 focus:ring-primary-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Time</label>
                    <input required type="time" value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white focus:ring-2 focus:ring-primary-500 outline-none" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Location</label>
                    <input required type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white focus:ring-2 focus:ring-primary-500 outline-none" placeholder="Venue or Link" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Type</label>
                    <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white focus:ring-2 focus:ring-primary-500 outline-none">
                      <option value="meetup">Meetup</option>
                      <option value="reunion">Reunion</option>
                      <option value="webinar">Webinar</option>
                      <option value="workshop">Workshop</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
                  <textarea required rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white focus:ring-2 focus:ring-primary-500 outline-none" placeholder="What is this event about?"></textarea>
                </div>

                <div>
                   <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Registration Link (Optional)</label>
                   <input type="url" value={formData.registrationLink} onChange={e => setFormData({...formData, registrationLink: e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl dark:text-white focus:ring-2 focus:ring-primary-500 outline-none" placeholder="https://..." />
                </div>

                <button 
                  type="submit" 
                  disabled={submitting}
                  className="w-full py-3 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {submitting ? (
                    <Loader className="w-5 h-5 animate-spin mr-2" />
                  ) : (
                    <Plus className="w-5 h-5 mr-2" />
                  )}
                  {submitting ? 'Creating Event...' : 'Create Event'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};