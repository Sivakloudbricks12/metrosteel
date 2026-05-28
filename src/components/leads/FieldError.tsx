import React from "react";

interface FieldErrorProps {
  /**
   * Error message to display. If undefined or empty, renders nothing.
   */
  message?: string;
}

/**
 * Simple reusable component for field validation errors.
 * Uses accessible markup (role="alert") so screen readers announce the message.
 */
export const FieldError: React.FC<FieldErrorProps> = ({ message }) => {
  if (!message) return null;
  return (
    <p className="text-sm text-red-600 mt-1" role="alert">
      {message}
    </p>
  );
};

export default FieldError;
