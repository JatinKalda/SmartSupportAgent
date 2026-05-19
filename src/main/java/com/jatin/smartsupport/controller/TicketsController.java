package com.jatin.smartsupport.controller;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

public class TicketsController {

    private final List<Ticket> tickets = new ArrayList<>();
    private final AtomicInteger nextId = new AtomicInteger(3);

    public TicketsController() {
        tickets.add(new Ticket(1, "Login issue", "Cannot login with SSO", "OPEN"));
        tickets.add(new Ticket(2, "Page error", "Dashboard throws 500", "IN_PROGRESS"));
    }

    public List<Ticket> getAll(String search) {
        if (search == null || search.isEmpty()) return tickets;
        String q = search.toLowerCase();
        List<Ticket> res = new ArrayList<>();
        for (Ticket t : tickets) {
            if (t.getTitle().toLowerCase().contains(q) || (t.getDescription() != null && t.getDescription().toLowerCase().contains(q))) {
                res.add(t);
            }
        }
        return res;
    }

    public Ticket getById(int id) {
        return tickets.stream().filter(t -> t.getId() == id).findFirst().orElse(null);
    }

    public Ticket create(Ticket ticket) {
        ticket.setId(nextId.getAndIncrement());
        if (ticket.getStatus() == null) ticket.setStatus("OPEN");
        tickets.add(ticket);
        return ticket;
    }

    public Ticket update(int id, Ticket updates) {
        for (int i = 0; i < tickets.size(); i++) {
            Ticket t = tickets.get(i);
            if (t.getId() == id) {
                if (updates.getTitle() != null) t.setTitle(updates.getTitle());
                if (updates.getDescription() != null) t.setDescription(updates.getDescription());
                if (updates.getStatus() != null) t.setStatus(updates.getStatus());
                tickets.set(i, t);
                return t;
            }
        }
        return null;
    }

    public boolean delete(int id) {
        return tickets.removeIf(t -> t.getId() == id);
    }

    static class Ticket {
        private int id;
        private String title;
        private String description;
        private String status;

        public Ticket() {}
        public Ticket(int id, String title, String description, String status) {
            this.id = id;
            this.title = title;
            this.description = description;
            this.status = status;
        }
        public int getId() { return id; }
        public void setId(int id) { this.id = id; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }
}
