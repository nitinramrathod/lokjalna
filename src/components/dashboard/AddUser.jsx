"use client";
import React, { useEffect, useRef, useState } from "react";
import Input from "@/components/form/Input";
import ImageInput from "@/components/form/ImageInput";
import SingleSelect from "@/components/form/SingleSelect";
import Button from "@/components/ui/Button";
import { transformToOptions } from "@/utils/helper/transformToOptions";
import {
  getUserDetail,
  postUser,
  updateUser,
} from "@/utils/services/dashboard.services";

const USER_ROLES = [
  { label: "Admin", value: "admin" },
  { label: "Editor", value: "editor" },
  { label: "Writer", value: "writer" },
  { label: "Reader", value: "reader" },
];

export default function AddUser({ callback, id, handleClose }) {
  const [data, setData] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!id) {
      setData({});
      return;
    }
    getUserDetail(id)
      .then((res) => {
        const { email, name, role, mobile, image, bio } = res?.data?.data || {};
        setData({
          email,
          name,
          role: transformToOptions(role),
          mobile,
          image,
          bio,
        });
      })
      .catch((err) => {
        console.error("Error fetching user detail:", err);
      });
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    const formData = new FormData();
    for (const [key, value] of Object.entries(data)) {
      if (value !== null && value !== undefined && key !== "role") {
        formData.append(key, value);
      }
    }

    if (data?.role?.value) {
      formData.set("role", data.role.value);
    }

    const file = fileInputRef.current?.files?.[0];
    if (file) {
      formData.append("image", file);
    }

    const saveUser = id ? updateUser : postUser;

    try {
      await saveUser(formData, id);
      if (callback) callback();
      if (handleClose) handleClose();
    } catch (err) {
      const apiErrors = err?.response?.data?.errors || {};
      setErrors(apiErrors);
      console.error("Error saving user:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <ImageInput
        innerRef={fileInputRef}
        id="user-image"
        name="image"
        label="Profile Photo"
        placeholder="Upload avatar"
        src={data?.image}
        error={errors?.image}
      />

      <Input
        onChange={handleInputChange}
        value={data?.name || ""}
        type="text"
        id="user-name"
        name="name"
        label="Full Name"
        placeholder="Enter name"
        error={errors?.name}
      />

      <Input
        onChange={handleInputChange}
        value={data?.email || ""}
        type="email"
        id="user-email"
        name="email"
        label="Email Address"
        placeholder="Enter email"
        error={errors?.email}
      />

      <Input
        onChange={handleInputChange}
        value={data?.mobile || ""}
        type="tel"
        id="user-mobile"
        name="mobile"
        label="Mobile Number"
        placeholder="Enter mobile"
        error={errors?.mobile}
      />

      {!id && (
        <Input
          onChange={handleInputChange}
          value={data?.password || ""}
          type="password"
          id="user-password"
          name="password"
          label="Password"
          placeholder="Set initial password"
          error={errors?.password}
        />
      )}

      <SingleSelect
        label="Role"
        id="user-role"
        name="role"
        value={data?.role}
        onChange={(selected) => setData((prev) => ({ ...prev, role: selected }))}
        options={USER_ROLES}
        error={errors?.role}
      />

      <Input
        onChange={handleInputChange}
        value={data?.bio || ""}
        as="textarea"
        name="bio"
        id="user-bio"
        label="Bio"
        placeholder="Short journalist bio"
        rows={3}
        error={errors?.bio}
      />

      <div className="flex items-center justify-end gap-2 pt-3">
        <Button type="button" variant="outline" onClick={handleClose}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {id ? "Update User" : "Create User"}
        </Button>
      </div>
    </form>
  );
}
