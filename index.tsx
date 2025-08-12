import { generateImage, improvePrompt, describeImage } from './geminiService';

document.addEventListener('DOMContentLoaded', () => {
  const generateButton = document.getElementById('generate-button') as HTMLButtonElement;
  const promptInput = document.getElementById('prompt-input') as HTMLTextAreaElement;
  const imageGallery = document.getElementById('image-gallery-container');
  const modelButtons = document.querySelectorAll('.model-button');
  const imageCountButtons = document.querySelectorAll('.image-count-button');
  const aspectRatioButtons = document.querySelectorAll('.aspect-ratio-button');
  const stylePresetSelector = document.getElementById('style-preset-selector') as HTMLSelectElement;
  const randomPromptButton = document.getElementById('random-prompt-button') as HTMLButtonElement;
  const improvePromptButton = document.getElementById('improve-prompt-button') as HTMLButtonElement;
  const describeImageButton = document.getElementById('describe-image-button') as HTMLButtonElement;
  const imageReferenceUploadButton = document.getElementById('image-reference-upload-button') as HTMLButtonElement;
  const imageReferenceInput = document.getElementById('image-reference-input') as HTMLInputElement;
  const imageReferencePreview = document.getElementById('image-reference-preview') as HTMLImageElement;
  const imageReferencePlaceholder = document.getElementById('image-reference-placeholder') as HTMLElement;
  const imageReferenceRemoveButton = document.getElementById('image-reference-remove-button') as HTMLButtonElement;
  const historyList = document.getElementById('history-list') as HTMLElement;
  const clearHistoryButton = document.getElementById('clear-history-button') as HTMLButtonElement;
  const openMenuButton = document.getElementById('open-menu-button') as HTMLButtonElement;
  const closeMenuButton = document.getElementById('close-menu-button') as HTMLButtonElement;
  const sideMenu = document.getElementById('side-menu') as HTMLElement;
  const sideMenuOverlay = document.getElementById('side-menu-overlay') as HTMLElement;
  const feedbackForm = document.getElementById('feedback-form') as HTMLFormElement;
  const feedbackInput = document.getElementById('feedback-input') as HTMLTextAreaElement;
  const feedbackSubmitButton = document.getElementById('feedback-submit') as HTMLButtonElement;
  const feedbackSuccessMessage = document.getElementById('feedback-success') as HTMLElement;

  let selectedModel = 'imagen-4.0-generate-preview-06-06';
  let selectedImageCount = 1;
  let selectedAspectRatio = '1:1';
  let selectedStylePreset = 'none';
  let uploadedImageData: string | null = null;
  let history: string[] = [];

  const randomPrompts = [
    'A hyper-realistic photograph of a futuristic city at sunset, with flying cars and neon lights.',
    'A cinematic shot of a lone astronaut on a desolate alien planet, staring at a twin-sun sky.',
    'A beautiful oil painting of a serene forest with a hidden waterfall.',
  ];

  function loadHistory() {
    const storedHistory = localStorage.getItem('leadarts-ai-history');
    if (storedHistory) {
      history = JSON.parse(storedHistory);
      renderHistory();
    }
  }

  function saveHistory() {
    localStorage.setItem('leadarts-ai-history', JSON.stringify(history));
  }

  function addToHistory(prompt: string) {
    if (!history.includes(prompt)) {
      history.unshift(prompt);
      if (history.length > 50) {
        history.pop();
      }
      saveHistory();
      renderHistory();
    }
  }

  function renderHistory() {
    historyList.innerHTML = '';
    if (history.length === 0) {
      historyList.innerHTML = '<p class="text-gray-400">No history yet.</p>';
      clearHistoryButton.disabled = true;
      return;
    }
    clearHistoryButton.disabled = false;
    history.forEach(prompt => {
      const li = document.createElement('li');
      li.className = 'text-sm text-gray-300 hover:bg-gray-700 p-2 rounded-md cursor-pointer';
      li.innerText = prompt;
      li.addEventListener('click', () => {
        promptInput.value = prompt;
        closeMenu();
      });
      historyList.appendChild(li);
    });
  }

  function clearHistory() {
    history = [];
    saveHistory();
    renderHistory();
  }

  function openMenu() {
    sideMenu.classList.remove('-translate-x-full');
    sideMenuOverlay.classList.remove('opacity-0', 'pointer-events-none');
  }

  function closeMenu() {
    sideMenu.classList.add('-translate-x-full');
    sideMenuOverlay.classList.add('opacity-0', 'pointer-events-none');
  }

  loadHistory();

  clearHistoryButton.addEventListener('click', clearHistory);
  openMenuButton.addEventListener('click', openMenu);
  closeMenuButton.addEventListener('click', closeMenu);
  sideMenuOverlay.addEventListener('click', closeMenu);

  modelButtons.forEach(button => {
    button.addEventListener('click', () => {
      const model = button.getAttribute('data-value');
      selectedModel = model === 'quality' ? 'imagen-4.0-generate-preview-06-06' : 'gemini-2.0-flash-preview-image-generation';
      modelButtons.forEach(btn => btn.classList.remove('border-indigo-500'));
      button.classList.add('border-indigo-500');
    });
  });

  imageCountButtons.forEach(button => {
    button.addEventListener('click', () => {
      selectedImageCount = parseInt(button.getAttribute('data-value') || '1', 10);
      imageCountButtons.forEach(btn => btn.classList.remove('bg-indigo-600'));
      button.classList.add('bg-indigo-600');
    });
  });

  aspectRatioButtons.forEach(button => {
    button.addEventListener('click', () => {
      selectedAspectRatio = button.getAttribute('data-value') || '1:1';
      aspectRatioButtons.forEach(btn => btn.classList.remove('border-indigo-500'));
      button.classList.add('border-indigo-500');
    });
  });

  stylePresetSelector.addEventListener('change', () => {
    selectedStylePreset = stylePresetSelector.value;
  });

  randomPromptButton.addEventListener('click', () => {
    const randomIndex = Math.floor(Math.random() * randomPrompts.length);
    promptInput.value = randomPrompts[randomIndex];
  });

  improvePromptButton.addEventListener('click', async () => {
    const currentPrompt = promptInput.value;
    if (!currentPrompt) {
      alert('Please enter a prompt to improve.');
      return;
    }
    improvePromptButton.disabled = true;
    improvePromptButton.innerText = 'Improving...';
    try {
      const improved = await improvePrompt(currentPrompt);
      promptInput.value = improved;
    } catch (error) {
      console.error(error);
      alert('An error occurred while improving the prompt.');
    } finally {
      improvePromptButton.disabled = false;
      improvePromptButton.innerText = 'AI Improve';
    }
  });

  imageReferenceUploadButton.addEventListener('click', () => {
    imageReferenceInput.click();
  });

  imageReferenceInput.addEventListener('change', () => {
    const file = imageReferenceInput.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        uploadedImageData = reader.result as string;
        imageReferencePreview.src = uploadedImageData;
        imageReferencePreview.classList.remove('hidden');
        imageReferencePlaceholder.classList.add('hidden');
        imageReferenceRemoveButton.classList.remove('hidden');
      };
      reader.readAsDataURL(file);
    }
  });

  imageReferenceRemoveButton.addEventListener('click', () => {
    uploadedImageData = null;
    imageReferencePreview.src = '';
    imageReferencePreview.classList.add('hidden');
    imageReferencePlaceholder.classList.remove('hidden');
    imageReferenceRemoveButton.classList.add('hidden');
    imageReferenceInput.value = '';
  });

  describeImageButton.addEventListener('click', async () => {
    if (!uploadedImageData) {
      alert('Please upload an image to describe.');
      return;
    }
    describeImageButton.disabled = true;
    describeImageButton.innerText = 'Describing...';
    try {
      const description = await describeImage(uploadedImageData);
      promptInput.value = description;
    } catch (error) {
      console.error(error);
      alert('An error occurred while describing the image.');
    } finally {
      describeImageButton.disabled = false;
      describeImageButton.innerText = 'Describe image';
    }
  });

  feedbackForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const feedback = feedbackInput.value;
    if (!feedback) {
      return;
    }
    feedbackInput.value = '';
    feedbackInput.disabled = true;
    feedbackSubmitButton.disabled = true;
    feedbackSuccessMessage.classList.remove('hidden');
  });

  if (generateButton && promptInput && imageGallery) {
    generateButton.addEventListener('click', async () => {
      let prompt = promptInput.value;
      if (!prompt) {
        alert('Please enter a prompt.');
        return;
      }

      addToHistory(prompt);

      if (selectedStylePreset !== 'none') {
        prompt = `${selectedStylePreset}, ${prompt}`;
      }

      generateButton.disabled = true;
      generateButton.innerText = 'Generating...';
      imageGallery.innerHTML = '<div class="text-center">Generating images...</div>';

      try {
        const imageUrls = await generateImage(prompt, selectedModel, selectedImageCount, selectedAspectRatio);
        imageGallery.innerHTML = '';
        imageUrls.forEach(imageUrl => {
          const imageElement = document.createElement('img');
          imageElement.src = imageUrl;
          imageElement.className = 'w-full h-auto rounded-lg shadow-lg';
          imageGallery.appendChild(imageElement);
        });
      } catch (error) {
        console.error(error);
        alert('An error occurred while generating the image.');
      } finally {
        generateButton.disabled = false;
        generateButton.innerText = 'Generate';
      }
    });
  }
});
