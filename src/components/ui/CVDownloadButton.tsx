import { useState, type ButtonHTMLAttributes } from "react";
import { Download } from "lucide-react";
import CVDownloadModal from "./CVDownloadModal";

const CVDownloadButton = ({
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  return (
    <>
      <button
        onClick={openModal}
        className={`
          inline-flex items-center justify-center gap-1.5 px-[18px] py-2 cursor-pointer
          text-meta font-semibold arcade-btn face-yellow
          ${className}
        `}
        {...props}
      >
        <Download size={15} />
        Download CV
      </button>

      <CVDownloadModal isOpen={isModalOpen} onClose={closeModal} />
    </>
  );
};

export default CVDownloadButton;
