import React, { useEffect, useState } from "react";
import axios from "axios";

const TagSelector = ({ selectedTags, setSelectedTags }) => {
  const [availableTags, setAvailableTags] = useState([]);
  const [newTag, setNewTag] = useState("");

  useEffect(() => {
    axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/tags`).then((res) => setAvailableTags(res.data));
  }, []);

  const handleAddTag = () => {
    if (!newTag) return;

    axios
      .post(`${process.env.REACT_APP_BACKEND_URL}/api/tags`, { name: newTag })
      .then((res) => {
        setAvailableTags([...availableTags, res.data]);
        setSelectedTags([...selectedTags, res.data._id]);
        setNewTag("");
      })
      .catch((err) => {
        console.error(err);
      });
  };

  const toggleTag = (tagId) => {
    if (selectedTags.includes(tagId)) {
      setSelectedTags(selectedTags.filter((id) => id !== tagId));
    } else {
      setSelectedTags([...selectedTags, tagId]);
    }
  };

  return (
    <div>
      <label className="block font-medium">Tags</label>
      <div className="flex gap-2 flex-wrap mb-2">
        {availableTags.map((tag) => (
          <button
            key={tag._id}
            type="button"
            className={`px-2 py-1 me-1 border badge badge-primary rounded-pill bg-light text-dark ${
              selectedTags.includes(tag._id)
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-700"
            }`}
            onClick={() => toggleTag(tag._id)}
          >
            {tag.name}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          placeholder="New tag"
          className="border rounded p-1"
        />
        <button type="button" onClick={handleAddTag} className="bg-green-600 px-2 py-1 rounded">
          Add Tag
        </button>
      </div>
    </div>
  );
};

export default TagSelector;
