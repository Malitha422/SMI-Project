import Finance from "../models/Finance.js";
import bcrypt from "bcrypt";

// Get Finance Manager Profile (by login user ID)
export const getFinanceProfile = async (req, res) => {
  try {
    const finance = await Finance.findById(req.user.id).select("-password");
    if (!finance) return res.status(404).json({ message: "Finance profile not found" });

    res.json({ finance });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update Finance Profile (without changing generatedId or email)
export const updateFinanceProfile = async (req, res) => {
  try {
    const updates = { ...req.body };
    delete updates.generatedId;
    delete updates.email;
    delete updates.role;
    delete updates.status;

    const finance = await Finance.findByIdAndUpdate(req.user.id, updates, { new: true }).select("-password");
    if (!finance) return res.status(404).json({ message: "Finance profile not found" });

    res.json({ message: "Profile updated", finance });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Change Password
export const changeFinancePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const finance = await Finance.findById(req.user.id);

    if (!finance) return res.status(404).json({ message: "Finance not found" });

    const isMatch = await bcrypt.compare(currentPassword, finance.password);
    if (!isMatch) return res.status(400).json({ message: "Current password is incorrect" });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    finance.password = hashedPassword;
    await finance.save();

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
