import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { pageVariants, pageTransition } from '../lib/animations';
import { useAuth } from '../context/AuthContext';
import AuthInput from '../components/AuthInput';
import LoadingButton from '../components/LoadingButton';

export default function CustomProjectPage() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const data = {
      projectTitle: formData.get('projectTitle'),
      projectDetails: formData.get('projectDetails'),
      budgetRange: formData.get('budgetRange'),
      deadline: formData.get('deadline'),
    };

    try {
      const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/api/custom-projects`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || 'Failed to submit request');
      }

      setSuccess('Your request has been submitted! We will contact you soon.');
      (e.target as HTMLFormElement).reset(); // Clear the form

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
    >
      <div className="max-w-3xl mx-auto p-8">
        <h1 className="text-3xl font-medium text-center uppercase tracking-widest my-8">
          Order a Custom Project
        </h1>
        <p className="text-center text-gray-600 mb-12">
          Have a unique idea? Our engineers can build it for you.
          Describe your project, and we'll get back to you with a quote.
        </p>

        <form onSubmit={handleSubmit} className="space-y-10">
          <AuthInput label="Project Title" id="projectTitle" name="projectTitle" type="text" required />
          
          <div>
            <label htmlFor="projectDetails" className="text-xs text-gray-500">Project Details</label>
            <textarea
              id="projectDetails"
              name="projectDetails"
              rows={6}
              className="w-full border-b border-gray-300 py-2 focus:outline-none focus:border-black"
              placeholder="Describe your project requirements, components, and goals..."
              required
            />
          </div>
          
          <div className="flex gap-8">
            <div className="w-1/2">
              <AuthInput label="Budget Range (Optional)" id="budgetRange" name="budgetRange" type="text" />
            </div>
            <div className="w-1/2">
              <AuthInput label="Desired Deadline (Optional)" id="deadline" name="deadline" type="date" />
            </div>
          </div>

          {error && <p className="text-red-500 text-sm text-center">{error}</p>}
          {success && <p className="text-green-600 text-sm text-center">{success}</p>}

          <LoadingButton type="submit" loading={loading}>
            Submit Request
          </LoadingButton>
        </form>
      </div>
    </motion.div>
  );
}