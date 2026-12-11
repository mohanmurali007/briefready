import React from 'react';
import { describe, expect, it, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App.jsx';

describe('BriefReady Freelancer End-to-End Flow', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('completes role selection -> dashboard -> new project -> analysis -> brief -> questions -> re-analysis -> my projects', async () => {
    render(<App />);

    // Step 1: Role Selection
    expect(screen.getByText(/Are you a freelancer or a user\?/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /I am a Freelancer/i }));

    // Step 2: Freelancer Dashboard
    await waitFor(() => {
      expect(screen.getByText(/Welcome back!/i)).toBeInTheDocument();
    });
    expect(screen.getByText('Total Projects')).toBeInTheDocument();
    expect(screen.getByText('Completed Projects')).toBeInTheDocument();
    expect(screen.getByText('Needing Clarification')).toBeInTheDocument();

    // Step 3: Create New Project
    const newProjectBtns = screen.getAllByRole('button', { name: /New Project/i });
    fireEvent.click(newProjectBtns[0]);
    expect(screen.getByText(/Create New Project/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Project Name/i), {
      target: { value: 'Sunrise Cafe Website' },
    });
    fireEvent.change(screen.getByLabelText(/Client Name/i), {
      target: { value: 'Neha Rao' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));

    // Step 4: Enter Client Request
    expect(screen.getByText(/Enter Client Request/i)).toBeInTheDocument();
    expect(screen.getByText(/Privacy & Traceability Note/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Client Message/i), {
      target: { value: 'Build a modern cafe website quickly with online ordering.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Analyse$/i }));

    // Step 5: Analysis Results
    await waitFor(() => {
      expect(screen.getByText(/Original Request \(Unchanged\)/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/Confirmed — Clearly Mentioned by Client/i)).toBeInTheDocument();
    expect(screen.getByText(/Unclear — Needs Clarification/i)).toBeInTheDocument();
    expect(screen.getByText(/Missing — Important Details Not Mentioned/i)).toBeInTheDocument();

    // Step 6: Project Brief (Edit & Save)
    fireEvent.click(screen.getByRole('button', { name: /Review Project Brief/i }));
    expect(screen.getByText(/Confirmed-Only Project Brief/i)).toBeInTheDocument();
    expect(screen.getAllByText(/To be confirmed/i).length).toBeGreaterThanOrEqual(2);
    fireEvent.click(screen.getByRole('button', { name: /Edit Brief/i }));
    fireEvent.change(screen.getByLabelText(/Project Overview/i), {
      target: { value: 'Sunrise Cafe custom ordering website overview' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save Brief/i }));
    expect(screen.getByText(/Sunrise Cafe custom ordering website overview/i)).toBeInTheDocument();

    // Step 7: Deliverables Checklist
    fireEvent.click(screen.getByRole('button', { name: /Next: Deliverables Checklist/i }));
    expect(screen.getByRole('heading', { name: 'Confirmed Deliverables' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Items to Be Confirmed' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Missing Deliverables' })).toBeInTheDocument();

    // Step 8: Client Clarification Questions
    fireEvent.click(screen.getByRole('button', { name: /Next: Clarification Questions/i }));
    expect(screen.getByText(/Client Clarification Questions/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Copy Selected/i })).toBeInTheDocument();
    // Reorder Q2 up
    fireEvent.click(screen.getByRole('button', { name: /Move question 2 up/i }));

    // Step 9: Client Answers & Re-analysis
    fireEvent.click(
      screen.getByRole('button', { name: /Got Client Answers\? Submit for Re-analysis/i })
    );
    fireEvent.change(screen.getByLabelText(/Paste Client Reply Message/i), {
      target: { value: 'We need it live by 25 January 2027. Pages: Home, Menu, Contact.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Submit Answers/i }));

    await waitFor(() => {
      expect(screen.getByText(/Re-analysis Complete/i)).toBeInTheDocument();
    });

    // Step 10: My Projects (Search & Delete)
    fireEvent.click(screen.getByRole('button', { name: /Back to My Projects/i }));
    expect(screen.getByRole('heading', { name: 'My Projects' })).toBeInTheDocument();
    expect(screen.getByText('Sunrise Cafe Website')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Search projects/i), {
      target: { value: 'Sunrise' },
    });
    expect(screen.getByText('Sunrise Cafe Website')).toBeInTheDocument();
    expect(screen.queryByText('FreshMart Shop App')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Delete Sunrise Cafe Website/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Confirm$/i }));
    expect(screen.queryByText('Sunrise Cafe Website')).not.toBeInTheDocument();
  });
});
