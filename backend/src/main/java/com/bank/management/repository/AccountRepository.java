package com.bank.management.repository;

import com.bank.management.model.Account;
import com.bank.management.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<Account, Long> {
    Optional<Account> findByUser(User user);
    Optional<Account> findByAccountNumber(String accountNumber);
}
// Note: SPLIT AS NEEDED, but I'll write them separately
