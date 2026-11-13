import './Loader.css';
function Loader({ message = "Loading..." }) {
    return(
        <div role="status" aria-live="polite" className="loader">
          <div className="loader-spinner" aria-hidden="true"></div>
          <p>{message}</p>
        </div>
    );
}

export default Loader;