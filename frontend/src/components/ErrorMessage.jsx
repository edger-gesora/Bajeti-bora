import './ErrorMessage.css';
function ErrorMessage({
    message = "Something went wrong. Please try again later.",
    onRetry,
}) {
    return (
        <div role="alert" className="error-message">
            <p>{message}</p>
            {onRetry && (
                <button type="button" onClick={onRetry}>
                    Try again
                </button>
            )}
        </div>
    );
}

export default ErrorMessage;