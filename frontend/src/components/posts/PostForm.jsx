import { useState } from "react";
import { useForm } from "react-hook-form";
import { X, Plus, Loader2, Save, Send } from "lucide-react";

export default function PostForm({
  initialData = null,
  onSubmit,
  isLoading = false,
  submitLabel = "Publish",
}) {
  const [tags, setTags] = useState(initialData?.tags || []);
  const [tagInput, setTagInput] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({
    defaultValues: {
      title: initialData?.title || "",
      content: initialData?.content || "",
    },
    mode: "onChange",
  });

  const handleAddTag = (e) => {
    e.preventDefault();
    const trimmed = tagInput.trim().toLowerCase();

    if (!trimmed || tags.includes(trimmed)) {
      setTagInput("");
      return;
    }

    setTags([...tags, trimmed]);
    setTagInput("");
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleTagKeyDown = (e) => {
    if (e.key === "Enter") {
      handleAddTag(e);
    }
    if (e.key === "Backspace" && !tagInput && tags.length > 0) {
      handleRemoveTag(tags[tags.length - 1]);
    }
  };

  const handleFormSubmit = (data) => {
    onSubmit({
      ...data,
      tags,
      status: "published",
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div>
        <label
          htmlFor="title"
          className="block text-lg font-medium text-gray-700 mb-2"
        >
          Title
        </label>
        <input
          id="title"
          type="text"
          placeholder="Enter your post title..."
          disabled={isLoading}
          className={`w-full px-4 py-3 text-lg border rounded-xl focus:outline-none focus:ring-2 transition-all ${
            errors.title
              ? "border-red-300 focus:ring-red-500"
              : "border-gray-300 focus:ring-blue-500 focus:border-transparent"
          }`}
          {...register("title", {
            required: "Title is required",
            minLength: {
              value: 3,
              message: "Title must be at least 3 characters",
            },
            maxLength: {
              value: 200,
              message: "Title cannot exceed 200 characters",
            },
          })}
        />
        {errors.title && (
          <p className="mt-1.5 text-sm text-red-600 flex items-center gap-1">
            <X className="w-3 h-3" />
            {errors.title.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="content"
          className="block text-lg font-medium text-gray-700 mb-2"
        >
          Content
        </label>
        <textarea
          id="content"
          rows={12}
          placeholder="Write your post content here... You can use HTML for formatting."
          disabled={isLoading}
          className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all resize-vertical ${
            errors.content
              ? "border-red-300 focus:ring-red-500"
              : "border-gray-300 focus:ring-blue-500 focus:border-transparent"
          }`}
          {...register("content", {
            required: "Content is required",
            minLength: {
              value: 10,
              message: "Content must be at least 10 characters",
            },
          })}
        />
        {errors.content && (
          <p className="mt-1.5 text-sm text-red-600 flex items-center gap-1">
            <X className="w-3 h-3" />
            {errors.content.message}
          </p>
        )}
      </div>

      <div>
        <label className="block text-lg font-medium text-gray-700 mb-2">
          Tags
        </label>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
              >
                #{tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="hover:text-red-600 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagKeyDown}
            placeholder="Add a tag and press Enter"
            disabled={isLoading}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
          <button
            type="button"
            onClick={handleAddTag}
            disabled={!tagInput.trim()}
            className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 disabled:opacity-50 transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        <p className="mt-1 text-xs text-gray-400">
          Press Enter to add a tag. Click X to remove.
        </p>
      </div>

      <div className="flex items-center gap-3 pt-4 border-t">
        <button
          type="button"
          disabled={isLoading}
          onClick={() => {
            handleSubmit((data) => {
              onSubmit({ ...data, tags, status: "draft" });
            })();
          }}
          className="flex items-center gap-2 px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 transition-colors"
        >
          <Save className="w-4 h-4" />
          Save as Draft
        </button>

        <button
          type="submit"
          disabled={isLoading}
          className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Publishing...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
