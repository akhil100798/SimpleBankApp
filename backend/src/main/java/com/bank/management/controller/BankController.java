package com.bank.management.controller;

import com.bank.management.model.*;
import com.bank.management.service.BankService;
import com.bank.management.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bank")
public class BankController {

    @Autowired
    private BankService bankService;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/account/{username}")
    public Account getAccount(@PathVariable String username) {
        User user = userRepository.findByUsername(username).orElseThrow(() -> new RuntimeException("User not found"));
        return bankService.getAccountByUser(user);
    }

    @PostMapping("/transaction/request")
    public Transaction requestTransaction(@RequestParam Long accountId, @RequestParam Double amount, @RequestParam Transaction.TransactionType type) {
        return bankService.requestTransaction(accountId, amount, type);
    }

    @GetMapping("/manager/pending")
    public List<Transaction> getPending() {
        return bankService.getPendingTransactions();
    }

    @PostMapping("/manager/approve/{id}")
    public Transaction approve(@PathVariable Long id) {
        return bankService.approveTransaction(id);
    }

    @PostMapping("/manager/reject/{id}")
    public Transaction reject(@PathVariable Long id) {
        return bankService.rejectTransaction(id);
    }

    @PostMapping("/manager/credit")
    public void managerCredit(@RequestParam String accountNumber, @RequestParam Double amount) {
        bankService.managerCredit(accountNumber, amount);
    }

    @GetMapping("/manager/accounts")
    public List<Account> getAllAccounts() {
        return bankService.getAllAccounts();
    }

    @PostMapping("/transfer")
    public void transfer(@RequestParam String fromAccount, @RequestParam String toAccount, @RequestParam Double amount) {
        bankService.transferMoney(fromAccount, toAccount, amount);
    }

    @GetMapping("/transactions/{username}")
    public List<Transaction> getTransactions(@PathVariable String username) {
        return bankService.getTransactionsByUser(username);
    }

    @GetMapping("/debug/accounts")
    public List<Account> getAllAccountsDebug() {
        return bankService.getAllAccounts();
    }

    @GetMapping("/debug/users")
    public List<User> getAllUsers() {
        return bankService.getAllUsers();
    }

    @PostMapping("/debug/migrate-accounts")
    public String migrateAccounts() {
        bankService.ensureAccountsForAllCustomers();
        return "Account migration completed";
    }
}
