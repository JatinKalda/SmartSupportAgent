import { useState } from 'react';
import { User, MessageSquare, Send } from 'lucide-react';
import { ticketAPI } from '../services/api';
import toast from 'react-hot-toast';

const TicketForm = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    customerName: '',
    issue: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.customerName.trim() || !formData.issue.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await ticketAPI.createTicket(formData);
      toast.success('Ticket created successfully!');

      // Reset form
      setFormData({
        customerName: '',
        issue: '',
      });

      // Call success callback if provided
      if (onSuccess) {
        onSuccess(response.data);
      }
    } catch (error) {
      console.error('Error creating ticket:', error);
      toast.error('Failed to create ticket. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="card p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Create New Ticket</h2>
        <p className="text-gray-600">
          Submit a customer support ticket. Our AI will automatically categorize and prioritize it.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Customer Name */}
        <div>
          <label htmlFor="customerName" className="block text-sm font-medium text-gray-700 mb-2">
            Customer Name
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              id="customerName"
              name="customerName"
              value={formData.customerName}
              onChange={handleChange}
              className="input-field pl-10"
              placeholder="Enter customer name"
              required
            />
          </div>
        </div>

        {/* Issue Description */}
        <div>
          <label htmlFor="issue" className="block text-sm font-medium text-gray-700 mb-2">
            Issue Description
          </label>
          <div className="relative">
            <MessageSquare className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
            <textarea
              id="issue"
              name="issue"
              value={formData.issue}
              onChange={handleChange}
              rows={4}
              className="input-field pl-10 resize-none"
              placeholder="Describe the customer's issue in detail..."
              required
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Creating Ticket...</span>
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              <span>Create Ticket</span>
            </>
          )}
        </button>
      </form>

      {/* AI Features Info */}
      <div className="mt-6 p-4 bg-primary-50 rounded-xl border border-primary-100">
        <div className="flex items-center space-x-2 mb-2">
          <div className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center">
            <span className="text-white text-xs font-bold">AI</span>
          </div>
          <span className="font-semibold text-primary-700">AI-Powered Processing</span>
        </div>
        <p className="text-sm text-primary-600">
          Our AI will automatically categorize the ticket, set priority, and generate an initial response.
        </p>
      </div>
    </div>
  );
};

export default TicketForm;