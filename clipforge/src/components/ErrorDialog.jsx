function ErrorDialog({ title, message, onClose }) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-[#2a2a2a] rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          <h2 className="text-xl font-semibold text-red-400 mb-3">{title}</h2>
          <p className="text-gray-300 mb-4">{message}</p>
          
          <div className="bg-red-900 bg-opacity-20 border border-red-700 rounded p-3 mb-4">
            <p className="text-sm text-red-300">
              To install FFmpeg, run this command in your terminal:
            </p>
            <code className="block mt-2 p-2 bg-black bg-opacity-40 rounded text-sm text-green-400">
              brew install ffmpeg
            </code>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white font-medium"
            >
              Quit Application
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ErrorDialog;

