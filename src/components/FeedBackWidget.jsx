import { useState } from 'react';
import { MessageSquare, X, Bug, Lightbulb, MessageCircle, Send, Star } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

export const FeedbackWidget = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  
  const [formData, setFormData] = useState({
    type: 'general',
    subject: '',
    message: '',
    rating: 0
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert("Please login to submit feedback");
      return;
    }
    
    setLoading(true);
    try {
      await api.submitFeedback(formData);
      setSubmitted(true);
      // Reset after showing success message
      setTimeout(() => {
        setSubmitted(false);
        setIsOpen(false);
        setFormData({ type: 'general', subject: '', message: '', rating: 0 });
      }, 2000);
    } catch (error) {
      alert("Failed to send feedback. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* 1. The Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-primary-600 hover:bg-primary-700 text-white p-4 rounded-full shadow-lg hover:shadow-primary-500/40 transition-all transform hover:-translate-y-1 flex items-center gap-2 group"
        >
          <MessageSquare className="w-6 h-6" />
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-in-out whitespace-nowrap">
            Feedback
          </span>
        </button>
      )}

      {/* 2. The Feedback Form Modal */}
      {isOpen && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 w-80 sm:w-96 overflow-hidden animate-in slide-in-from-bottom-5 fade-in duration-200">
          
          {/* Header */}
          <div className="bg-primary-600 p-4 flex justify-between items-center text-white">
            <h3 className="font-bold flex items-center gap-2">
              <MessageCircle className="w-5 h-5" /> Share Feedback
            </h3>
            <button 
              onClick={() => setIsOpen(false)}
              className="hover:bg-primary-700 p-1 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-5">
            {submitted ? (
              <div className="text-center py-8 text-green-600 dark:text-green-400">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Send className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-lg">Thank You!</h4>
                <p className="text-sm text-slate-500 dark:text-slate-400">Your feedback helps us improve.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* Type Selection */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({...formData, type: 'bug'})}
                    className={`flex flex-col items-center p-2 rounded-lg border text-xs font-medium transition-all ${
                      formData.type === 'bug' 
                        ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400' 
                        : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Bug className="w-5 h-5 mb-1" /> Bug
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({...formData, type: 'feature'})}
                    className={`flex flex-col items-center p-2 rounded-lg border text-xs font-medium transition-all ${
                      formData.type === 'feature' 
                        ? 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400' 
                        : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    <Lightbulb className="w-5 h-5 mb-1" /> Feature
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({...formData, type: 'general'})}
                    className={`flex flex-col items-center p-2 rounded-lg border text-xs font-medium transition-all ${
                      formData.type === 'general' 
                        ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400' 
                        : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    <MessageSquare className="w-5 h-5 mb-1" /> General
                  </button>
                </div>

                {/* Rating (Only for general feedback) */}
                {formData.type === 'general' && (
                  <div className="flex justify-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFormData({...formData, rating: star})}
                        className={`p-1 transition-transform hover:scale-110 ${
                          formData.rating >= star ? 'text-yellow-400 fill-current' : 'text-slate-300 dark:text-slate-600'
                        }`}
                      >
                        <Star className="w-6 h-6" />
                      </button>
                    ))}
                  </div>
                )}

                {/* Subject */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Subject</label>
                  <input
                    required
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({...formData, subject: e.target.value})}
                    placeholder={formData.type === 'bug' ? "e.g., Image upload failed" : "e.g., Add dark mode"}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none dark:text-white"
                  />
                </div>

                {/* Message */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Details</label>
                  <textarea
                    required
                    rows="3"
                    value={formData.message}
                    onChange={(e) => setFormData({...formData, message: e.target.value})}
                    placeholder="Tell us more..."
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none dark:text-white resize-none"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2 bg-primary-600 text-white rounded-lg text-sm font-bold hover:bg-primary-700 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Sending...' : 'Submit Feedback'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};