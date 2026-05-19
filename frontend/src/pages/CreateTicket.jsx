import { useNavigate } from 'react-router-dom';
import TicketForm from '../components/TicketForm';

const CreateTicket = () => {
  const navigate = useNavigate();

  const handleTicketCreated = (ticket) => {
    // Navigate to the ticket details page
    navigate(`/ticket/${ticket.id}`);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Support Ticket</h1>
        <p className="text-gray-600">
          Submit a new customer support request. Our AI will automatically process and categorize the ticket.
        </p>
      </div>

      <TicketForm onSuccess={handleTicketCreated} />
    </div>
  );
};

export default CreateTicket;