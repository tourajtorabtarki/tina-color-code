    .text
    .globl main
main:
    push %rbp
    mov %rsp, %rbp
    push %rbx
    push %r12
    push %r13
    push %r14
    push %r15
    xor %ebx, %ebx
    xor %r12d, %r12d
    mov numbers(%rip), %r13d
    mov numbers(%rip), %r14d
    xor %r15d, %r15d
loop:
    cmp $5, %ebx
    jge done
    lea numbers(%rip), %rax
    mov (%rax,%rbx,4), %eax
    add %eax, %r12d
    cmp %r13d, %eax
    jge not_min
    mov %eax, %r13d
not_min:
    cmp %r14d, %eax
    jle not_max
    mov %eax, %r14d
not_max:
    test $1, %eax
    jnz not_even
    inc %r15d
not_even:
    inc %ebx
    jmp loop
done:
    lea fmt_count(%rip), %rdi
    mov $5, %esi
    xor %eax, %eax
    call printf@PLT
    lea fmt_sum(%rip), %rdi
    mov %r12d, %esi
    xor %eax, %eax
    call printf@PLT
    lea fmt_min(%rip), %rdi
    mov %r13d, %esi
    xor %eax, %eax
    call printf@PLT
    lea fmt_max(%rip), %rdi
    mov %r14d, %esi
    xor %eax, %eax
    call printf@PLT
    lea fmt_even(%rip), %rdi
    mov %r15d, %esi
    xor %eax, %eax
    call printf@PLT
    xor %eax, %eax
    pop %r15
    pop %r14
    pop %r13
    pop %r12
    pop %rbx
    pop %rbp
    ret
    .section .rodata
fmt_count: .string "count=%d\n"
fmt_sum:   .string "sum=%d\n"
fmt_min:   .string "min=%d\n"
fmt_max:   .string "max=%d\n"
fmt_even:  .string "even=%d\n"
    .data
numbers: .long 3, 1, 4, 1, 5
    .section .note.GNU-stack,"",@progbits
