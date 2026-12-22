document.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const input = form.elements.name;
    const valid = input.value.trim() !== "";
    input.setAttribute("aria-invalid", String(!valid));
    document.getElementById("msg").textContent = valid ? form.dataset.ok : form.dataset.error;
    if (!valid) input.focus();
});
